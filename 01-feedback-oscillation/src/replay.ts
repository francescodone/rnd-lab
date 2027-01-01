/** Rebuilds the code after every step of a recorded run, without executing anything. */
import { createHash } from 'node:crypto';
import { applySed, readShell } from './shell.ts';

export interface Message { role: string; content?: unknown; tool_calls?: { function: { name: string; arguments: unknown } }[] | null }
export type Files = Map<string, string | null>; // null: the file does not exist
/** `error`: the compiler rejected the code, so the tests did not run or did not count. */
export type Outcome = 'fail' | 'error' | 'pass' | 'unclear';
export interface State { hash: string; step: number; via: string; files: Files }
export interface TestRun { step: number; outcome: Outcome; hash: string; files: Files }
export interface Replay { states: State[]; tests: TestRun[]; inconsistent: string[]; unmodeled: string[]; final: Files }

const ROOTS = /^(\/testbed|\/workspace\/[^/]+|\/app|\/repo)(\/|$)/;
const TEST_FILE = /(^|\/)(__tests__|__mocks__|__snapshots__|tests?|specs?|e2e|fixtures?|cypress)(\/|$)|[._-](test|spec|e2e|stories)\.|\.snap$/i;
const NOT_CODE = /\.(md|mdx|txt|lock|log|map|png|svg|diff|patch|orig|bak)$|(^|\/)(package-lock\.json|pnpm-lock\.yaml|node_modules|dist|build|coverage|\.git|\.changeset|docs?|changelog[^/]*)(\/|$)/i;
const SCRATCH = /(^|\/)[^/]*(repro|scratch|tmp|temp|debug|verify|demo|example|check|try|sandbox|playground)[^/]*$/i;

export const text = (content: unknown): string => (typeof content === 'string' ? content : content == null ? ''
  : Array.isArray(content) ? content.map((part) => text((part as { text?: unknown }).text ?? part)).join('\n') : JSON.stringify(content));

/** Path inside the repository, or null for files outside it. */
export function repoPath(path: string, cwd = ''): string | null {
  const root = ROOTS.exec(path);
  let inside = root ? path.slice(root[0].length) : path;
  if (!root && (/^[/~$]/.test(path) || cwd.startsWith('\0'))) return null;
  if (!root && cwd) inside = `${cwd}/${inside}`;
  const parts: string[] = [];
  for (const part of inside.split('/')) {
    if (part === '..') { if (!parts.length) return null; parts.pop(); } else if (part && part !== '.') parts.push(part);
  }
  return parts.join('/');
}

/** Files that define the code state: no tests, documentation, build output or the agent's own scratch files. */
export function isSource(path: string, base: Files): boolean {
  if (TEST_FILE.test(path) || NOT_CODE.test(path)) return false;
  return base.get(path) != null || (path.includes('/') && !SCRATCH.test(path));
}

/** Ignores formatting: indentation, line breaks around code, and blank lines. */
export const normalize = (content: string): string => content.replace(/\s+/g, ' ').replace(/ ?([{}()[\],;:<>=]) ?/g, '$1').trim();

export function hashState(files: Files, base: Files): string {
  const changed = [...files].filter(([path, content]) => {
    if (!isSource(path, base)) return false;
    const original = base.get(path) ?? null;
    return content === null || original === null ? content !== original : normalize(content) !== normalize(original);
  }).sort(([a], [b]) => (a < b ? -1 : 1));
  if (!changed.length) return 'base';
  const hash = createHash('sha256');
  for (const [path, content] of changed) hash.update(`${path}\0${content === null ? '\0deleted' : normalize(content)}\0`);
  return hash.digest('hex').slice(0, 16);
}

/** Some frameworks return the command output inside JSON, with escaped line breaks. */
function unwrap(output: string): string {
  if (!/^\s*\{/.test(output)) return output;
  try {
    const parsed = JSON.parse(output) as Record<string, unknown>;
    return ['output', 'stdout', 'stderr', 'exception_info'].map((key) => parsed[key]).filter((value) => typeof value === 'string').join('\n') || output;
  } catch { return output.replace(/\\n/g, '\n'); }
}

export function readOutcome(output: string): Outcome {
  const clean = unwrap(output).replace(/\u001b\[[\d;]*m/g, '');
  if (/^\s*Tests?:?\s.*\b[1-9]\d* failed|^\s*Test (Files|Suites):?\s.*\b[1-9]\d* failed|\b[1-9]\d* failing\b|^\s*(✖|×) [1-9]\d* (tests?|hooks?) failed|^[#ℹ] fail [1-9]|^not ok \d|^\s*[1-9]\d* tests? failed|^\s*FAIL\s+\S+\.[jt]sx?|^\s*Failures: [1-9]|Executed \d+ of \d+.*\b[1-9]\d* FAILED/m.test(clean)) return 'fail';
  if (/\berror TS\d+:|Test suite failed to run/.test(clean)) return 'error';
  if (/^\s*Tests?:?\s.*\b[1-9]\d* passed|^\s*Test (Files|Suites):?\s.*\b[1-9]\d* passed|\b[1-9]\d* passing\b|^\s*[1-9]\d* tests? passed|^[#ℹ] fail 0|^\s*PASS\s+\S+\.[jt]sx?|Executed (\d+) of \1\b.*SUCCESS/m.test(clean)) return 'pass';
  return 'unclear';
}

interface ToolCall { step: number; name: string; args: Record<string, unknown>; output: string }

export function toolCalls(messages: Message[]): ToolCall[] {
  const calls: ToolCall[] = [];
  messages.forEach((message, step) => {
    (message.tool_calls ?? []).forEach((call, offset) => {
      let args = call.function.arguments;
      if (typeof args === 'string') { try { args = JSON.parse(args); } catch { args = {}; } }
      const reply = messages[step + 1 + offset];
      calls.push({ step, name: call.function.name, args: (args ?? {}) as Record<string, unknown>, output: reply?.role === 'tool' ? text(reply.content) : '' });
    });
  });
  return calls;
}

type Edit =
  | { kind: 'write'; path: string; content: string }
  | { kind: 'replace'; path: string; from: string; to: string; all: boolean }
  | { kind: 'insert'; path: string; line: number; content: string }
  | { kind: 'undo'; path: string };

/** Translates the edit tools of the different frameworks into one form. */
export function readEdits({ name, args }: ToolCall): Edit[] {
  const get = (...names: string[]) => { for (const key of names) if (typeof args[key] === 'string') return args[key] as string; return ''; };
  const path = get('file_path', 'filePath', 'path');
  const all = args.replace_all === true || args.replaceAll === true;
  switch (name.toLowerCase()) {
    case 'edit': return [{ kind: 'replace', path, from: get('old_string', 'oldString'), to: get('new_string', 'newString'), all }];
    case 'write': return [{ kind: 'write', path, content: get('content') }];
    case 'multiedit': return ((args.edits ?? []) as Record<string, unknown>[]).map((edit) => ({
      kind: 'replace', path, from: String(edit.old_string ?? edit.oldString ?? ''), to: String(edit.new_string ?? edit.newString ?? ''), all: edit.replace_all === true || edit.replaceAll === true,
    }));
    case 'str_replace_editor': case 'file_editor': case 'str_replace_based_edit_tool':
      switch (args.command) {
        case 'create': return [{ kind: 'write', path, content: get('file_text') }];
        case 'str_replace': return [{ kind: 'replace', path, from: get('old_str'), to: get('new_str'), all: false }];
        case 'insert': return [{ kind: 'insert', path, line: Number(args.insert_line), content: get('new_str', 'insert_text') }];
        case 'undo_edit': return [{ kind: 'undo', path }];
      }
  }
  return [];
}

export const isShell = (name: string) => /^(bash|execute_bash|shell|terminal)$/i.test(name);

/** Every repository file a run may touch, so that its original content can be fetched first. */
export function touchedPaths(messages: Message[]): Set<string> {
  const paths = new Set<string>();
  const add = (path: string, cwd = '') => { const inside = repoPath(path, cwd); if (inside) paths.add(inside); };
  let cwd = '';
  for (const call of toolCalls(messages)) {
    for (const edit of readEdits(call)) add(edit.path);
    if (!isShell(call.name)) continue;
    for (const action of readShell(String(call.args.command ?? ''))) {
      if (action.kind === 'cd') cwd = repoPath(action.path, cwd) ?? '\0outside';
      else if (action.kind === 'write' || action.kind === 'substitute') add(action.path, cwd);
      else if (action.kind === 'move') { add(action.from, cwd); add(action.to, cwd); } else if (action.kind === 'delete' || action.kind === 'restore') action.paths.forEach((path) => add(path, cwd));
    }
  }
  return paths;
}

const REPORTED_ERROR = /^\s*(OBSERVATION:\s*)?(<tool_use_error>|<error>|error\b|ERROR|No replacement|Invalid|String to replace|Could not|Failed|File has not been read|Tool execution|Found \d+ matches|The (path|file|`)[^\n]*(does not exist|not found|already exists)|oldString)/i;

/**
 * @param persistentShell whether `cd` in one command still applies to the next one
 */
export function replay(messages: Message[], base: Files, persistentShell: boolean): Replay {
  let files: Files = new Map(base);
  const history = new Map<string, (string | null)[]>();
  const stashes: Files[] = [];
  const states: State[] = [{ hash: 'base', step: 0, via: 'start', files: new Map(files) }];
  const tests: TestRun[] = [];
  const inconsistent: string[] = [];
  const unmodeled: string[] = [];
  let unknownId = 0;
  let cwd = '';
  const set = (path: string, content: string | null) => {
    history.set(path, [...(history.get(path) ?? []), files.get(path) ?? null]);
    files.set(path, content);
  };
  const unknown = (path: string) => { set(path, `\0unknown ${++unknownId}`); if (isSource(path, base)) unmodeled.push(path); };
  const under = (path: string, folder: string) => folder === '' || path === folder || path.startsWith(`${folder}/`);

  for (const call of toolCalls(messages)) {
    let via = call.name.toLowerCase();
    for (const edit of readEdits(call)) {
      const path = repoPath(edit.path);
      if (!path || REPORTED_ERROR.test(call.output)) continue;
      const current = files.get(path) ?? null;
      if (edit.kind === 'write') set(path, edit.content);
      else if (edit.kind === 'undo') { const previous = history.get(path)?.pop(); if (previous !== undefined) files.set(path, previous); via = 'undo'; } else if (current === null) { if (edit.kind === 'replace' && edit.from === '') set(path, edit.to); else if (isSource(path, base)) inconsistent.push(`step ${call.step}: ${path} is missing`); } else if (edit.kind === 'insert') {
        const lines = current.split('\n');
        lines.splice(edit.line, 0, edit.content.replace(/\n$/, ''));
        set(path, lines.join('\n'));
      } else {
        const count = edit.from === '' ? 0 : current.split(edit.from).length - 1;
        if (count === 0 || (count > 1 && !edit.all)) { if (isSource(path, base)) inconsistent.push(`step ${call.step}: ${count} matches in ${path}`); } else set(path, edit.all ? current.split(edit.from).join(edit.to) : current.replace(edit.from, () => edit.to));
      }
    }
    if (isShell(call.name)) {
      if (!persistentShell) cwd = '';
      const command = String(call.args.command ?? '');
      const tested: { hash: string; files: Files; compile: boolean }[] = [];
      for (const action of readShell(command)) {
        if (action.kind === 'cd') cwd = repoPath(action.path, cwd) ?? '\0outside';
        else if (action.kind === 'test' || action.kind === 'compile') tested.push({ hash: hashState(files, base), files: new Map(files), compile: action.kind === 'compile' });
        else if (action.kind === 'unknown') { unmodeled.push(`step ${call.step}: ${action.reason}`); via = action.reason; } else if (action.kind === 'write') {
          const path = repoPath(action.path, cwd);
          if (!path) continue;
          if (action.content === '\0unknown') unknown(path); else set(path, (action.append ? files.get(path) ?? '' : '') + action.content);
          via = 'shell write';
        } else if (action.kind === 'delete') {
          for (const target of action.paths) { const folder = repoPath(target, cwd); if (folder) for (const path of [...files.keys()]) if (under(path, folder)) set(path, null); }
          via = 'rm';
        } else if (action.kind === 'restore') {
          for (const target of action.paths) { const folder = repoPath(target, cwd); if (folder !== null) for (const path of [...files.keys()]) if (under(path, folder) && base.get(path) != null) set(path, base.get(path)!); }
          via = 'git restore';
        } else if (action.kind === 'stash') {
          stashes.push(new Map(files));
          for (const path of [...files.keys()]) if (base.get(path) != null) files.set(path, base.get(path)!);
          via = 'git stash';
        } else if (action.kind === 'unstash') { const saved = stashes.pop(); if (saved) for (const [path, content] of saved) if (base.get(path) != null) files.set(path, content); via = 'git stash pop'; } else if (action.kind === 'substitute') {
          const path = repoPath(action.path, cwd);
          if (!path) continue;
          const current = files.get(path) ?? null;
          const result = current === null ? null : applySed(current, action.script);
          if (result === null) unknown(path); else set(path, result);
          via = 'sed';
        } else if (action.kind === 'move') {
          const from = repoPath(action.from, cwd); let to = repoPath(action.to, cwd);
          const content = from ? files.get(from) ?? null : null;
          if (from && to && action.to.endsWith('/')) to = `${to}/${from.split('/').pop()}`;
          if (to) { if (content !== null) set(to, content); else if (files.get(to) != null || base.get(to) != null) unknown(to); }
          if (from && !action.keep && content !== null) set(from, null);
          via = action.keep ? 'cp' : 'mv';
        }
      }
      const outcome = readOutcome(call.output);
      const same = new Set(tested.map(({ hash }) => hash)).size === 1;
      const [first] = tested;
      // A compiler run only says something about the code when it reports an error.
      if (first && (tested.some(({ compile }) => !compile) || outcome === 'error')) tests.push({ step: call.step, outcome: same ? outcome : 'unclear', hash: first.hash, files: first.files });
    }
    const hash = hashState(files, base);
    if (hash !== states.at(-1)!.hash) states.push({ hash, step: call.step, via, files: new Map(files) });
  }
  return { states, tests, inconsistent, unmodeled, final: files };
}

/** Applies a git patch to the original files. Returns null if it does not fit. */
export function applyPatch(patch: string, base: Files): Files | null {
  const result: Files = new Map(base);
  for (const part of patch.split(/^(?=diff --git )/m).filter((section) => section.startsWith('diff --git '))) {
    const names = /^diff --git a\/(.+?) b\/(.+)$/m.exec(part);
    if (!names || /^(Binary files|GIT binary patch)/m.test(part)) continue;
    const [, from, to] = names as unknown as [string, string, string];
    if (/^deleted file mode/m.test(part)) { result.set(from, null); continue; }
    const original = /^new file mode/m.test(part) ? '' : base.get(from);
    if (original == null) return null;
    const source = original === '' ? [] : original.split('\n');
    const output: string[] = [];
    let position = 0;
    const lines = part.split('\n');
    let noNewline = false;
    for (let i = 0; i < lines.length; i++) {
      const hunk = /^@@ -(\d+)(?:,(\d+))? \+\d+(?:,(\d+))? @@/.exec(lines[i]!);
      if (!hunk) continue;
      let oldLeft = Number(hunk[2] ?? 1);
      let newLeft = Number(hunk[3] ?? 1);
      const start = Number(hunk[1]) - (oldLeft === 0 ? 0 : 1);
      while (position < start) output.push(source[position++] ?? '');
      while (oldLeft > 0 || newLeft > 0) {
        const line = lines[++i];
        if (line === undefined) return null;
        if (line.startsWith('\\')) continue;
        if (line.startsWith('+')) { output.push(line.slice(1)); newLeft--; } else {
          if ((source[position] ?? '').trimEnd() !== line.slice(1).trimEnd()) return null;
          position++; oldLeft--;
          if (!line.startsWith('-')) { output.push(line.slice(1)); newLeft--; }
        }
      }
      if (lines[i + 1]?.startsWith('\\')) noNewline = true;
    }
    while (position < source.length) output.push(source[position++]!);
    if (original === '' && !noNewline) output.push('');
    if (from !== to) result.set(from, null);
    result.set(to, output.join('\n'));
  }
  return result;
}
