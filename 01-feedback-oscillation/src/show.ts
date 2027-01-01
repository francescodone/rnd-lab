/** Prints the edits, commands and results of a downloaded run, for reading by hand. Usage: node src/show.ts <run ID or prefix> [from] [to] [width] */
import { readdirSync, readFileSync } from 'node:fs';
import { isShell, readEdits, readOutcome, text, toolCalls, type Message } from './replay.ts';
import { readShell } from './shell.ts';

const [id = '', from = '0', to = 'Infinity', width = '240'] = process.argv.slice(2);
const file = readdirSync('data/runs').find((entry) => id !== '' && entry.startsWith(id));
if (!file) throw new Error(`No downloaded run starts with "${id}"`);
const { messages } = JSON.parse(readFileSync(`data/runs/${file}`, 'utf8')) as { messages: Message[] };
const flat = (value: string) => value.replace(/\s+/g, ' ');
const start = (value: string) => flat(value).slice(0, Number(width));
const end = (value: string) => flat(value).slice(-Number(width));

/** Skips the part that two texts share, so that the actual change is visible. */
function change(before: string, after: string): string {
  const [a, b] = [flat(before), flat(after)];
  let same = 0;
  while (same < a.length && a[same] === b[same]) same++;
  const at = Math.max(0, same - 30);
  return `- ${a.slice(at, at + Number(width))}\n       + ${b.slice(at, at + Number(width))}`;
}

for (const call of toolCalls(messages)) {
  if (call.step < Number(from) || call.step > Number(to)) continue;
  const edits = readEdits(call);
  if (!edits.length && !isShell(call.name)) continue;
  const said = text(messages[call.step]!.content);
  if (said.trim()) console.log(`[${call.step}] says: ${start(said)}`);
  for (const edit of edits) {
    console.log(`[${call.step}] ${edit.kind} ${edit.path}`);
    if (edit.kind === 'replace') console.log(`       ${change(edit.from, edit.to)}`);
  }
  if (!isShell(call.name)) continue;
  const command = String(call.args.command ?? '');
  const checks = readShell(command).some(({ kind }) => kind === 'test' || kind === 'compile');
  console.log(`[${call.step}] $ ${start(command)}\n       ${checks ? readOutcome(call.output).toUpperCase() : 'output'}: ${end(call.output)}`);
}
