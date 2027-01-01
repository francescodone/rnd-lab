import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyPatch, hashState, readOutcome, replay, repoPath, type Files, type Message } from '../src/replay.ts';
import { findLooseReturns, findReturns } from '../src/returns.ts';
import { applySed, readShell } from '../src/shell.ts';

const base: Files = new Map([['src/a.ts', 'let x = 1;\n'], ['src/b.ts', 'let y = 1;\n']]);
const FAIL = 'Tests:       1 failed, 3 passed, 4 total';
const PASS = 'Tests:       4 passed, 4 total';
const call = (name: string, args: object, output = 'ok'): Message[] => [
  { role: 'assistant', content: '', tool_calls: [{ function: { name, arguments: JSON.stringify(args) } }] },
  { role: 'tool', content: output },
];
const edit = (from: string, to: string, file = 'src/a.ts') => call('Edit', { file_path: `/testbed/${file}`, old_string: from, new_string: to });
const bash = (command: string, output = '') => call('Bash', { command }, output);
const run = (...parts: Message[][]) => replay(parts.flat(), base, false);

test('finds a strict return: A rejected, then B, then A again', () => {
  const result = run(edit('x = 1', 'x = 2'), bash('npx jest', FAIL), edit('x = 2', 'x = 3'), bash('npx jest', FAIL), edit('x = 3', 'x = 2'));
  assert.deepEqual(findReturns(result).map(({ kind, rejectedAt, step }) => ({ kind, rejectedAt, step })), [{ kind: 'strict', rejectedAt: 2, step: 8 }]);
});

test('ignores formatting differences', () => {
  const result = run(edit('x = 1', 'x = 2'), bash('npx jest', FAIL), edit('x = 2', 'x = 3'), edit('let x = 3;', 'let  x=2;\n'));
  assert.equal(findReturns(result).length, 1);
});

test('does not count a return to code that passed or was never tested', () => {
  assert.equal(findReturns(run(edit('x = 1', 'x = 2'), bash('npx jest', PASS), edit('x = 2', 'x = 3'), edit('x = 3', 'x = 2'))).length, 0);
  assert.equal(findReturns(run(edit('x = 1', 'x = 2'), edit('x = 2', 'x = 3'), edit('x = 3', 'x = 2'))).length, 0);
});

test('repeating a test or a failed edit is not a return', () => {
  assert.equal(findReturns(run(edit('x = 1', 'x = 2'), bash('npx jest', FAIL), bash('npx jest', FAIL))).length, 0);
});

test('a return to the original code is a full undo', () => {
  const result = run(bash('npx jest', FAIL), edit('x = 1', 'x = 2'), bash('git checkout -- src/a.ts'));
  assert.deepEqual(findReturns(result).map(({ kind }) => kind), ['full undo']);
});

test('stash, test and pop across commands is marked as a stash', () => {
  const result = run(edit('x = 1', 'x = 2'), bash('npx jest', FAIL), bash('git stash'), bash('npx jest', FAIL), bash('git stash pop'));
  assert.deepEqual(findReturns(result).map(({ kind, stash }) => [kind, stash]), [['strict', true]]);
});

test('stash, test and pop in one command tests the original code and is no return', () => {
  const result = run(edit('x = 1', 'x = 2'), bash('npx jest', FAIL), bash('git stash && npx jest; git stash pop', FAIL));
  assert.equal(findReturns(result).length, 0);
  assert.equal(result.tests[1]!.hash, 'base');
});

test('finds a loose return of one file', () => {
  const result = run(edit('x = 1', 'x = 2'), bash('npx jest', FAIL), edit('x = 2', 'x = 3'), edit('y = 1', 'y = 2', 'src/b.ts'), edit('x = 3', 'x = 2'));
  assert.equal(findReturns(result).length, 0);
  assert.deepEqual(findLooseReturns(result, base).map(({ path }) => path), ['src/a.ts']);
});

test('reports edits that do not fit the rebuilt code', () => {
  assert.equal(run(edit('missing', 'x')).inconsistent.length, 1);
});

test('test files and scratch files are not part of the state', () => {
  const files = new Map([...base, ['src/a.test.ts', 'changed'], ['repro.ts', 'x'], ['src/new.ts', 'x']]);
  assert.notEqual(hashState(files, base), 'base');
  files.delete('src/new.ts');
  assert.equal(hashState(files, base), 'base');
});

test('reads shell commands', () => {
  assert.deepEqual(readShell("cat > src/a.ts <<'EOF'\nlet x = '>';\nEOF\nnpx jest 2>&1 | tail -5"), [
    { kind: 'write', path: 'src/a.ts', content: "let x = '>';\n", append: false }, { kind: 'test' }]);
  assert.deepEqual(readShell('cat jest.config.js; grep -rn "test" src > /dev/null'), []);
  assert.deepEqual(readShell('cd packages/x && CI=1 timeout 60 yarn test foo'), [{ kind: 'cd', path: 'packages/x' }, { kind: 'test' }]);
  assert.equal(readShell("python3 - <<'EOF'\nopen('a','w').write('x')\nEOF")[0]!.kind, 'unknown');
  assert.equal(readShell('npx eslint src --fix')[0]!.kind, 'unknown');
  assert.deepEqual(readShell('npm install jest'), []);
});

test('applies simple sed scripts and refuses others', () => {
  assert.equal(applySed('a(1)\nb\n', 's/a(1)/c/'), 'c\nb\n');
  assert.equal(applySed('a\nb\nc\n', '2,3d'), 'a\n');
  assert.equal(applySed('a b\n', 's/\\(a\\) \\(b\\)/\\2 \\1/'), 'b a\n');
  assert.equal(applySed('a\n', '/a/d'), null);
});

test('reads test outcomes', () => {
  assert.equal(readOutcome('  12 passing\n  1 failing'), 'fail');
  assert.equal(readOutcome('\u001b[1mTests\u001b[22m  4 passed (4)'), 'pass');
  assert.equal(readOutcome('Cannot find module'), 'unclear');
  assert.equal(readOutcome('src/a.ts(1,2): error TS2345: no'), 'error');
  assert.equal(readOutcome('{ "returncode": 0, "output": "a\\nTests: 1 passed, 1 total\\n" }'), 'pass');
  assert.equal(readOutcome('{\n "returncode": 1, "output": "a\\nTests: 1 failed, 1 total\\n... cut'), 'fail');
  assert.equal(readOutcome('Tests:       0 failed, 4 passed'), 'pass');
});

test('applies patches', () => {
  const patch = 'diff --git a/src/a.ts b/src/a.ts\n--- a/src/a.ts\n+++ b/src/a.ts\n@@ -1 +1,2 @@\n-let x = 1;\n+let x = 2;\n+let z = 3;\ndiff --git a/src/c.ts b/src/c.ts\nnew file mode 100644\n--- /dev/null\n+++ b/src/c.ts\n@@ -0,0 +1 @@\n+new\n';
  const result = applyPatch(patch, base)!;
  assert.equal(result.get('src/a.ts'), 'let x = 2;\nlet z = 3;\n');
  assert.equal(result.get('src/c.ts'), 'new\n');
  assert.equal(applyPatch(patch.replace('-let x = 1;', '-other'), base), null);
});

test('maps paths into the repository', () => {
  assert.equal(repoPath('/testbed/src/a.ts'), 'src/a.ts');
  assert.equal(repoPath('/workspace/org__repo__1/src/a.ts'), 'src/a.ts');
  assert.equal(repoPath('../b.ts', 'src'), 'b.ts');
  assert.equal(repoPath('/tmp/x.ts'), null);
});

test('compiler errors count as a rejection, clean compiler runs do not count as a test', () => {
  const actions = (command: string) => readShell(command).map(({ kind }) => kind);
  assert.deepEqual(actions('npx tsc --noEmit'), ['compile']);
  assert.deepEqual(actions('npm run build'), ['compile']);
  assert.deepEqual(actions('npx tsx scratch.ts'), []);
  assert.deepEqual(actions('npm run test:unit'), ['test']);
  const edit = (from: string, to: string) => call('Edit', { file_path: '/testbed/src/a.ts', old_string: from, new_string: to });
  const run = (output: string) => replay([...edit('1', '2'), ...call('Bash', { command: 'npx tsc' }, output), ...edit('2', '3'), ...edit('3', '2')], base, true);
  const rejected = run('src/a.ts(1,2): error TS2345: no');
  assert.deepEqual(findReturns(rejected).map(({ rejectedBy, kind }) => [rejectedBy, kind]), [['compiler', 'strict']]);
  assert.equal(run('').tests.length, 0);
  assert.equal(findReturns(run('')).length, 0);
});
