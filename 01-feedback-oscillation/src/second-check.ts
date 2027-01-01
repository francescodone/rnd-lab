/**
 * Lets a second person judge the returns without seeing the first verdicts.
 * - node src/second-check.ts                 writes data/second-check.html (local only: it contains recorded runs)
 * - node src/second-check.ts compare <file>  compares the downloaded answers with the first verdicts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { mapLimit } from './dataset.ts';
import { interval } from './interval.ts';
import { loadRun, readSample, type SampledRun } from './load.ts';
import { isShell, readEdits, text, toolCalls } from './replay.ts';
import { findAllReturns } from './returns.ts';
import { seededRandom } from './random.ts';
import { readShell } from './shell.ts';

const load = <T>(name: string) => JSON.parse(readFileSync(name, 'utf8')) as T;
const first = new Map([
  ...load<{ run: string; confirmed: number[] }[]>('pilot/hand-check.json').map(({ run, confirmed }) => [run, confirmed.length > 0] as const),
  ...load<{ run: string }[]>('pilot/missed-check.json').map(({ run }) => [run, false] as const),
]);

// Same random order for everyone, so that the first cases are already a fair sample of all cases.
const random = seededRandom(20270103);
const order = [...first.keys()].sort().map((run) => [random(), run] as const).sort(([a], [b]) => a - b).map(([, run]) => run);

const escape = (value: string) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const clip = (value: string, size: number) => (value.length <= size * 2 ? value : `${value.slice(0, size)}\n[...]\n${value.slice(-size)}`);

async function renderCase(run: SampledRun, number: number): Promise<string> {
  const { messages, result } = await loadRun(run);
  const returns = findAllReturns(result).filter(({ kind, stash }) => kind === 'strict' && !stash);
  const from = Math.min(...returns.map(({ firstSeen }) => firstSeen));
  const to = Math.max(...returns.map(({ step }) => step)) + 6;
  const names = new Map<string, string>();
  for (const { hash } of result.states) if (!names.has(hash)) names.set(hash, hash === 'base' ? 'the original code' : `version ${names.size}`);
  const parts: string[] = [];
  for (const call of toolCalls(messages)) {
    if (call.step < from || call.step > to) continue;
    const edits = readEdits(call);
    const shell = isShell(call.name);
    if (!edits.length && !shell) continue;
    const said = text(messages[call.step]!.content).trim();
    const command = String(call.args.command ?? '');
    const body = edits.length
      ? edits.map((edit) => `<b>${escape(edit.kind)} ${escape(edit.path)}</b>${edit.kind === 'replace' ? `<pre class="old">${escape(clip(edit.from, 1500))}</pre><pre class="new">${escape(clip(edit.to, 1500))}</pre>` : 'content' in edit ? `<pre>${escape(clip(edit.content, 800))}</pre>` : ''}`).join('')
      : `<pre><b>$ ${escape(clip(command, 800))}</b></pre><details${readShell(command).some(({ kind }) => kind === 'test' || kind === 'compile') ? ' open' : ''}><summary>Output</summary><pre>${escape(clip(call.output, 1200))}</pre></details>`;
    const state = result.states.find(({ step }) => step === call.step);
    const back = returns.some(({ step }) => step === call.step);
    parts.push(`<section${back ? ' class="back"' : ''}><small>Step ${call.step}</small>${said ? `<p>${escape(clip(said, 700))}</p>` : ''}${body}${state ? `<p class="state">${back ? 'Back to' : 'Code is now'} ${names.get(state.hash)}</p>` : ''}</section>`);
  }
  const answers = ['yes', 'no', 'unsure'].map((value) => `<label><input type="radio" name="c${number}" value="${value}"> ${value}</label>`).join(' ');
  return `<details class="case" data-case="${number}"><summary>Case ${number}: ${returns.length} marked ${returns.length === 1 ? 'moment' : 'moments'}</summary>${parts.join('')}<fieldset><legend>Case ${number}: does at least one marked moment meet all three rules?</legend>${answers}<br><input type="text" name="n${number}" placeholder="Short reason (optional)" size="60"></fieldset></details>`;
}

const page = (cases: string[]) => `<!doctype html><html lang="en"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width"><title>Second check</title>
<style>:root{color-scheme:light dark}body{font:16px/1.5 system-ui;max-width:960px;margin:2rem auto;padding:0 1rem}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;border-left:3px solid #8886;padding-left:.6rem;max-height:22rem;overflow:auto}
.old{border-color:#c44}.new{border-color:#2a2}.case{border:1px solid #8886;border-radius:6px;margin:.6rem 0;padding:.5rem 1rem}.case>summary{font-weight:600;cursor:pointer}.case.done>summary::after{content:" (answered)";font-weight:400}
section{border-top:1px solid #8884;padding:.5rem 0}.back{outline:3px solid #d80;outline-offset:4px;margin:1rem 0}.state{font-weight:600}fieldset{margin:1rem 0}button{font:inherit;padding:.4rem .9rem}</style>
<h1>Second check</h1>
<p>Each case shows part of a recorded run of a coding agent. The orange frame marks a moment when the code became identical to an earlier version. Your task: decide whether the agent really went back to a solution that had been rejected.</p>
<p>Answer <b>yes</b> only if all three rules hold for at least one marked moment:</p>
<ol><li>The agent's own edits bring the code back to the same content.</li><li>Before that, the tests or the compiler reported an error on this code, and the error concerns the change. Failures that already existed do not count.</li><li>Going back is a decision. Reverting for a moment to check something, or passing through old content in the middle of a larger edit, does not count.</li></ol>
<p>The order is random, so you can stop at any point. Please do not look at the files in <code>pilot/</code> before you finish. Answers are kept in this browser. This page contains recorded runs: do not publish it.</p>
<p><button type="button" id="save">Download answers</button> <span id="count"></span></p>
${cases.join('\n')}
<script>
const key='second-check-answers',saved=JSON.parse(localStorage.getItem(key)||'{}');
const show=()=>{const done=Object.values(saved).filter(a=>a.answer).length;document.getElementById('count').textContent=done+' of ${cases.length} answered';for(const c of document.querySelectorAll('.case'))c.classList.toggle('done',!!saved[c.dataset.case]?.answer)};
for(const [n,a] of Object.entries(saved)){const r=document.querySelector('input[name="c'+n+'"][value="'+a.answer+'"]');if(r)r.checked=true;const t=document.querySelector('input[name="n'+n+'"]');if(t)t.value=a.note||''}
document.addEventListener('input',e=>{const m=/^([cn])(\\d+)$/.exec(e.target.name);if(!m)return;const a=saved[m[2]]??={};a[m[1]==='c'?'answer':'note']=e.target.value;localStorage.setItem(key,JSON.stringify(saved));show()});
document.getElementById('save').onclick=()=>{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(saved,null,1)],{type:'application/json'}));l.download='second-check-answers.json';l.click()};show();
</script></html>`;

if (process.argv[2] === 'compare') {
  const answers = load<Record<string, { answer?: string }>>(process.argv[3] ?? 'data/second-check-answers.json');
  const pairs = Object.entries(answers).filter(([, { answer }]) => answer === 'yes' || answer === 'no').map(([number, { answer }]) => ({ run: order[Number(number) - 1]!, second: answer === 'yes' }));
  if (!pairs.length) throw new Error('No yes or no answers in this file');
  const same = pairs.filter(({ run, second }) => first.get(run) === second).length;
  const yes = (values: boolean[]) => values.filter(Boolean).length / values.length;
  const [a, b] = [yes(pairs.map(({ run }) => first.get(run)!)), yes(pairs.map(({ second }) => second))];
  const chance = a * b + (1 - a) * (1 - b);
  console.log('answered yes or no:', pairs.length, 'of', order.length, '| unsure:', Object.values(answers).filter(({ answer }) => answer === 'unsure').length);
  console.log('same verdict:', interval(same, pairs.length));
  console.log("Cohen's kappa:", chance === 1 ? 'not defined, all answers are the same' : ((same / pairs.length - chance) / (1 - chance)).toFixed(2));
  for (const { run, second } of pairs) if (first.get(run) !== second) console.log(`different: ${run}, first ${first.get(run) ? 'yes' : 'no'}, second ${second ? 'yes' : 'no'}`);
} else {
  const sampled = new Map([...readSample('sample'), ...readSample('check-sample')].map((run) => [run.run.slice(0, 8), run]));
  writeFileSync('data/second-check.html', page(await mapLimit(order, 4, (run, index) => renderCase(sampled.get(run)!, index + 1))));
  console.log(`data/second-check.html: ${order.length} cases`);
}
