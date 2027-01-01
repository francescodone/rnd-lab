/** Loads a downloaded run with the original content of every file it touches, and rebuilds its code states. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { mapLimit, patientFetch } from './dataset.ts';
import { replay, touchedPaths, type Files, type Message } from './replay.ts';

export interface SampledRun { framework: string; model: string; instance: string; repo: string; run: string; resolved: number; baseCommit: string | null }

export const readSample = (name: string) => (JSON.parse(readFileSync(`pilot/${name}.json`, 'utf8')) as { runs: SampledRun[] }).runs;

async function originalFile(run: SampledRun, path: string): Promise<string | null> {
  const cached = `data/base/${run.repo.replace('/', '__')}@${run.baseCommit!.slice(0, 12)}__${path.replaceAll('/', '~')}`.slice(0, 240).concat('.json');
  if (existsSync(cached)) { const { content } = JSON.parse(readFileSync(cached, 'utf8')); return content; }
  const response = await patientFetch(`https://raw.githubusercontent.com/${run.repo}/${run.baseCommit}/${path.split('/').map(encodeURIComponent).join('/')}`);
  if (!response.ok && response.status !== 404) throw new Error(`${response.status} for ${run.repo}/${path}`);
  const content = response.ok ? await response.text() : null;
  mkdirSync('data/base', { recursive: true });
  writeFileSync(cached, JSON.stringify({ content }));
  return content;
}

export async function loadRun(run: SampledRun) {
  const { messages, finalPatch } = JSON.parse(readFileSync(`data/runs/${run.run}.json`, 'utf8')) as { messages: Message[]; finalPatch: string };
  const paths = touchedPaths(messages);
  for (const match of finalPatch.matchAll(/^diff --git a\/(.+?) b\/(.+)$/gm)) { paths.add(match[1]!); paths.add(match[2]!); }
  const wanted = [...paths].filter((path) => !/(^|\/)node_modules\//.test(path) && !/[*?{}$`\s]/.test(path));
  const base: Files = new Map(await mapLimit(wanted, 4, async (path) => [path, run.baseCommit ? await originalFile(run, path) : null] as const));
  return { messages, finalPatch, base, result: replay(messages, base, !['opencode', 'minisweagent'].includes(run.framework)) };
}
