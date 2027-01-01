/**
 * Reads shell commands without running them, and finds the ones that change files.
 * Only a few simple forms are understood. Everything else that could write is reported as "unknown".
 */
export type ShellAction =
  | { kind: 'write'; path: string; content: string; append: boolean }
  | { kind: 'delete'; paths: string[] }
  | { kind: 'restore'; paths: string[] }
  | { kind: 'stash' }
  | { kind: 'unstash' }
  | { kind: 'substitute'; path: string; script: string }
  | { kind: 'move'; from: string; to: string; keep: boolean }
  | { kind: 'cd'; path: string }
  | { kind: 'test' }
  | { kind: 'compile' }
  | { kind: 'unknown'; reason: string };

interface Segment { words: string[]; raw: string; redirects: { path: string; append: boolean }[]; heredoc?: string }

/** Splits a command line into simple commands. Handles quotes, redirects and heredocs. */
export function splitCommand(command: string): Segment[] {
  const segments: Segment[] = [];
  const pendingHeredocs: { segment: Segment; tag: string; stripTabs: boolean }[] = [];
  let segment: Segment = { words: [], raw: '', redirects: [] };
  let word = '';
  let inWord = false;
  let redirect: { append: boolean } | null = null;
  const endWord = () => {
    if (!inWord) return;
    if (redirect) { segment.redirects.push({ path: word, append: redirect.append }); redirect = null; } else segment.words.push(word);
    word = ''; inWord = false;
  };
  const endSegment = () => {
    endWord();
    if (segment.words.length || segment.redirects.length) segments.push(segment);
    segment = { words: [], raw: '', redirects: [] };
  };
  for (let i = 0; i < command.length; i++) {
    const char = command[i]!;
    segment.raw += char;
    if (char === "'") {
      const end = command.indexOf("'", i + 1);
      const stop = end < 0 ? command.length : end;
      word += command.slice(i + 1, stop); inWord = true; segment.raw += command.slice(i + 1, stop + 1); i = stop;
    } else if (char === '"') {
      inWord = true;
      for (i++; i < command.length && command[i] !== '"'; i++) {
        if (command[i] === '\\' && '"\\$`'.includes(command[i + 1] ?? '')) i++;
        word += command[i]; segment.raw += command[i];
      }
    } else if (char === '\\') {
      if (command[i + 1] === '\n') i++; else { word += command[++i] ?? ''; inWord = true; }
    } else if (char === '#' && !inWord) {
      while (i + 1 < command.length && command[i + 1] !== '\n') i++;
    } else if (char === '<' && command[i + 1] === '<' && command[i + 2] !== '<') {
      endWord();
      const match = /^<<(-?)\s*(['"]?)([\w.-]+)\2/.exec(command.slice(i));
      if (match) { pendingHeredocs.push({ segment, tag: match[3]!, stripTabs: match[1] === '-' }); i += match[0].length - 1; }
    } else if (char === '>') {
      if (/^\d$|^&$/.test(word)) { word = ''; inWord = false; } else endWord();
      const append = command[i + 1] === '>';
      if (append) i++;
      if (command[i + 1] === '&') { i += 1; while (/[\d-]/.test(command[i + 1] ?? '')) i++; } else redirect = { append };
    } else if (char === '\n') {
      endWord();
      const waiting = pendingHeredocs.splice(0);
      if (waiting.length) {
        for (const { segment: owner, tag, stripTabs } of waiting) {
          const lines: string[] = [];
          let position = i + 1;
          for (;;) {
            const newline = command.indexOf('\n', position);
            const line = command.slice(position, newline < 0 ? undefined : newline);
            position = newline < 0 ? command.length + 1 : newline + 1;
            if ((stripTabs ? line.replace(/^\t+/, '') : line) === tag || newline < 0) {
              if ((stripTabs ? line.replace(/^\t+/, '') : line) !== tag) lines.push(line);
              break;
            }
            lines.push(stripTabs ? line.replace(/^\t+/, '') : line);
          }
          owner.heredoc = lines.map((line) => `${line}\n`).join('');
          i = position - 1;
        }
      }
      endSegment();
    } else if (char === ';' || char === '|' || (char === '&' && command[i + 1] !== '>')) {
      endSegment();
      if (command[i + 1] === char) i++;
    } else if (/\s/.test(char)) endWord();
    else { word += char; inWord = true; }
  }
  endSegment();
  return segments;
}

const SCRIPT_WRITES = /writeFile|appendFile|\.write\(|write_text|open\([^)]*['"][wa]\+?['"]|unlink|rename|shutil|os\.remove|createWriteStream/;
const FIXERS = /--fix\b|--write\b|(^|\s)-w\b.*prettier|prettier\b.*\s-w\b|\bformat\b(?!.*--check)|\blint:fix\b|\bcodemod\b|\bcodegen\b/;

const RUNNERS = /^(npx|npm|yarn|pnpm|bunx?|node|deno|lerna|nx|turbo|rush|make|jest|vitest|mocha|ava|tap|jasmine|karma|uvu|lage|wireit)$/;
const TESTS = /(^|[\s/.:=])(jest|vitest|mocha|ava|tap|jasmine|karma|uvu|playwright test|cypress run|react-scripts test|ng test|--test)(\.m?js|\.cmd)?(\s|$)|(^|\s)(run\s+)?(t|tst|test)([:-][:\w-]*)?(\s|$)/;
const COMPILERS = /\s(tsc|vue-tsc|svelte-check|tsd)(\s|$)|\s(run\s+)?(build|type-?check|types|compile|check)([:-][:\w-]*)?(\s|$)/;
const NOT_TESTS = /--version|--showConfig|--listTests|\bbuild\b|(^|\s)(add|install|i|why|ls|list|info|view)\s/;

export function readShell(command: string): ShellAction[] {
  const actions: ShellAction[] = [];
  for (const { words: all, raw, redirects, heredoc } of splitCommand(command)) {
    const words = all.slice(all.findIndex((word) => !/^\w+=/.test(word) && !['sudo', 'time', 'then', 'do', 'else', '{', '(', '!', 'if'].includes(word)));
    if (words[0] === 'timeout') words.splice(0, 1 + words.slice(1).findIndex((word) => /^\d/.test(word)) + 1);
    const [fullName = '', ...args] = words;
    const name = fullName.replace(/^.*\/(?=[^/]+$)/, '');
    const plain = args.filter((arg) => !arg.startsWith('-'));
    const files = redirects.filter(({ path }) => !path.startsWith('/dev/'));
    if (name === 'cd') actions.push({ kind: 'cd', path: plain[0] ?? '~' });
    else if (name === 'rm') actions.push({ kind: 'delete', paths: plain });
    else if (name === 'mv' || name === 'cp') {
      if (plain.length === 2) actions.push({ kind: 'move', from: plain[0]!, to: plain[1]!, keep: name === 'cp' });
      else actions.push({ kind: 'unknown', reason: name });
    } else if (name === 'sed' || name === 'perl') {
      const inPlace = args.some((arg) => /^-[a-zA-Z]*i/.test(arg) || arg.startsWith('--in-place'));
      if (inPlace) {
        const scripts = args.flatMap((arg, i) => (args[i - 1] === '-e' ? [arg] : []));
        const rest = args.filter((arg, i) => !arg.startsWith('-') && args[i - 1] !== '-e' && arg !== '');
        const script = scripts.length ? scripts.join('\n') : rest.shift();
        if (name === 'sed' && script !== undefined && !args.some((arg) => /^-[a-zA-Z]*[Ez]|^-r/.test(arg))) for (const path of rest) actions.push({ kind: 'substitute', path, script });
        else actions.push({ kind: 'unknown', reason: `${name} -i` });
      }
    } else if (name === 'git') {
      const at = args[0] === '-C' ? 2 : 0;
      const verb = args[at];
      const rest = args.slice(at + 1);
      const paths = (rest.includes('--') ? rest.slice(rest.indexOf('--') + 1) : rest).filter((arg) => !arg.startsWith('-'));
      if (verb === 'stash') {
        const sub = rest.find((arg) => !arg.startsWith('-')) ?? 'push';
        if (sub === 'push' && !rest.includes('--')) actions.push({ kind: 'stash' });
        else if (sub === 'pop' || sub === 'apply') actions.push({ kind: 'unstash' });
        else if (!['list', 'show', 'drop'].includes(sub)) actions.push({ kind: 'unknown', reason: 'git stash' });
      } else if (verb === 'checkout' || verb === 'restore') {
        if (rest.includes('--staged') || rest.includes('-b')) continue;
        if (verb === 'checkout' && !rest.includes('--') && !paths.every((path) => /[./]/.test(path))) actions.push({ kind: 'unknown', reason: 'git checkout' });
        else if (rest.some((arg) => arg.startsWith('--source')) || paths.some((path) => /^(HEAD[~^]|[0-9a-f]{7,40}$)/.test(path))) actions.push({ kind: 'unknown', reason: 'git checkout from commit' });
        else actions.push({ kind: 'restore', paths: paths.filter((path) => path !== 'HEAD') });
      } else if (verb === 'reset' && rest.includes('--hard')) actions.push({ kind: 'restore', paths: ['.'] });
      else if (['apply', 'am', 'revert', 'cherry-pick', 'merge', 'commit', 'rebase', 'pull', 'mv', 'rm', 'clean'].includes(verb ?? '')) actions.push({ kind: 'unknown', reason: `git ${verb}` });
    } else if (name === 'patch' || name === 'ed' || name === 'truncate') actions.push({ kind: 'unknown', reason: name });
    else if (/^(python3?|node|bun|deno|ruby|tsx|ts-node)$/.test(name) && SCRIPT_WRITES.test(`${raw}\n${heredoc ?? ''}`)) actions.push({ kind: 'unknown', reason: `${name} script` });
    else if (FIXERS.test(words.join(' ')) && /^(npx|npm|yarn|pnpm|bunx?|eslint|prettier|node)$/.test(name)) actions.push({ kind: 'unknown', reason: 'formatter or generator' });
    else if (name === 'find' && /-delete|-exec\s+(rm|sed|mv)/.test(words.join(' '))) actions.push({ kind: 'unknown', reason: 'find' });
    else if (name === 'xargs' && /\b(sed|rm|mv)\b/.test(words.join(' '))) actions.push({ kind: 'unknown', reason: 'xargs' });
    else if (name === 'tee' && plain.length && heredoc !== undefined) for (const path of plain) actions.push({ kind: 'write', path, content: heredoc, append: args.includes('-a') });
    const line = [name, ...args].join(' ');
    if (RUNNERS.test(name) && TESTS.test(` ${line}`) && !NOT_TESTS.test(line)) actions.push({ kind: 'test' });
    else if (RUNNERS.test(name) && COMPILERS.test(` ${line}`) && !/--version/.test(line)) actions.push({ kind: 'compile' });
    else if (/^(tsc|vue-tsc)$/.test(name)) actions.push({ kind: 'compile' });
    if (files.length && name !== 'tee') {
      for (const { path, append } of files) {
        if (name === 'cat' && heredoc !== undefined && !plain.length) actions.push({ kind: 'write', path, content: heredoc, append });
        else if (name === 'echo' && !/[$`\\]/.test(raw)) actions.push({ kind: 'write', path, content: `${args.filter((arg) => arg !== '-n').join(' ')}${args[0] === '-n' ? '' : '\n'}`, append });
        else actions.push({ kind: 'write', path, content: '\0unknown', append });
      }
    }
  }
  return actions;
}

/** Applies a simple sed script (s, d with line numbers). Returns null if the script is not supported. */
export function applySed(content: string, script: string): string | null {
  const trailing = content.endsWith('\n');
  let lines = (trailing ? content.slice(0, -1) : content).split('\n');
  for (const command of script.split('\n').flatMap((line) => (/^\s*(\d+(,(\d+|\$))?)?\s*s/.test(line) ? [line] : line.split(';'))).map((line) => line.trim()).filter(Boolean)) {
    const match = /^(?:(\d+)(?:,(\d+|\$))?)?\s*([sd])(.*)$/s.exec(command);
    if (!match) return null;
    const from = match[1] ? Number(match[1]) : 1;
    const to = match[2] === '$' ? lines.length : match[2] ? Number(match[2]) : match[1] ? from : lines.length;
    if (match[3] === 'd') {
      if (match[4] || !match[1]) return null;
      lines = lines.filter((_, i) => i + 1 < from || i + 1 > to);
      continue;
    }
    const delimiter = match[4]![0]!;
    const parts: string[] = [''];
    for (let i = 1; i < match[4]!.length; i++) {
      const char = match[4]![i]!;
      if (char === '\\' && match[4]![i + 1] === delimiter) { parts[parts.length - 1] += delimiter; i++; } else if (char === '\\') { parts[parts.length - 1] += char + (match[4]![++i] ?? ''); } else if (char === delimiter) parts.push('');
      else parts[parts.length - 1] += char;
    }
    if (parts.length !== 3 || !/^[g]?$/.test(parts[2]!)) return null;
    if (/\[:|\\[<>bwsn]/.test(parts[0]!) || /\\[nULlE]/.test(parts[1]!)) return null;
    // Basic regular expressions: \( \) \+ \? \| \{ \} are special, the plain characters are literal.
    const pattern = parts[0]!.replace(/\\([(){}+?|])|([(){}+?|])/g, (_all, escaped, literal) => escaped ?? `\\${literal}`);
    const replacement = parts[1]!.replace(/\$/g, '$$$$').replace(/\\(\d)|\\(.)|&/g, (_all, group, char) => (group ? `$${group}` : char ?? '$&'));
    let regex: RegExp;
    try { regex = new RegExp(pattern, parts[2]); } catch { return null; }
    lines = lines.map((line, i) => (i + 1 >= from && i + 1 <= to ? line.replace(regex, replacement) : line));
  }
  return lines.join('\n') + (trailing ? '\n' : '');
}
