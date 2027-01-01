/**
 * Draws the pilot samples and downloads only those runs. Usage: node src/draw-sample.ts [check-sample]
 * - sample: 40 random TypeScript runs per framework, as planned.
 * - check-sample: 200 more runs per framework with an edit tool, only to check returns by hand.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { IndexedRun } from './build-index.ts';
import { REVISION, mapLimit, openParquet, patientFetch } from './dataset.ts';
import { asyncBufferFromUrl, parquetReadObjects } from 'hyparquet';
import { compressors } from 'hyparquet-compressors';

const isCheck = process.argv[2] === 'check-sample';
const name = isCheck ? 'check-sample' : 'sample';
const PER_FRAMEWORK = isCheck ? 200 : 40;
const SEED = isCheck ? 20270102 : 20270101;
const TASKS = 'https://huggingface.co/datasets/nebius/SWE-rebench-V2/resolve/d7608f017a29ab256400ad4b73d5248d97204966/data/train-00000-of-00001.parquet';

/** Small seeded random generator (mulberry32). */
function seededRandom(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const index = JSON.parse(readFileSync('data/index.json', 'utf8')) as { revision: string; runs: IndexedRun[] };
if (index.revision !== REVISION) throw new Error('The index belongs to another dataset revision');

const random = seededRandom(SEED);
const used = new Set<string>(isCheck ? JSON.parse(readFileSync('pilot/sample.json', 'utf8')).runs.map(({ run }: { run: string }) => run) : []);
const known = index.runs.filter((run) => run.resolved >= 0 && !used.has(run.run) && !(isCheck && run.framework === 'minisweagent'));
const sample = Object.entries(Object.groupBy(known, (run) => run.framework))
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([, runs]) => {
    const pool = runs!.toSorted((a, b) => a.file.localeCompare(b.file) || a.row - b.row);
    return Array.from({ length: PER_FRAMEWORK }, () => pool.splice(Math.floor(random() * pool.length), 1)[0]!);
  });

// Base commits are needed to fetch the original source files.
const commitCache = 'data/base-commits.json';
if (!existsSync(commitCache)) {
  const redirect = await patientFetch(TASKS, { method: 'HEAD', redirect: 'manual' });
  const file = await asyncBufferFromUrl({ url: redirect.headers.get('location') ?? TASKS, fetch: patientFetch as typeof fetch });
  const rows = await parquetReadObjects({ file, columns: ['instance_id', 'base_commit', 'repo'], compressors });
  writeFileSync(commitCache, JSON.stringify(Object.fromEntries(rows.map((row) => [row.instance_id, row.base_commit]))));
}
const commits = JSON.parse(readFileSync(commitCache, 'utf8')) as Record<string, string>;

mkdirSync('data/runs', { recursive: true });
mkdirSync('pilot', { recursive: true });
writeFileSync(`pilot/${name}.json`, `${JSON.stringify({
  dataset: 'nvidia/Open-SWE-Traces', revision: REVISION, seed: SEED, perFramework: PER_FRAMEWORK,
  runs: sample.map(({ size: _size, ...run }) => ({ ...run, baseCommit: commits[run.instance] ?? null })),
}, null, 1)}\n`);

const pathOf = (run: IndexedRun) => `data/runs/${run.run}.json`;
const missing = sample.filter((run) => !existsSync(pathOf(run)));
let done = sample.length - missing.length;
console.log(`${done}/${sample.length} runs already here`);
await mapLimit(Object.values(Object.groupBy(missing, (run) => run.file)), 6, async (runs) => {
  const { read } = await openParquet({ path: runs![0]!.file, size: runs![0]!.size });
  for (const run of runs!) {
    const [row] = await read(['messages', 'metadata', 'trajectory_id'], run.row, run.row + 1);
    if (row?.trajectory_id !== run.run) throw new Error(`Row mismatch for ${run.run}`);
    writeFileSync(pathOf(run), JSON.stringify({ messages: row.messages, finalPatch: row.metadata?.model_patch?.patch ?? '' },
      (_key, value) => (typeof value === 'bigint' ? Number(value) : value)));
    if (++done % 25 === 0) console.log(`${done}/${sample.length} runs`);
  }
});
console.log(`missing base commits: ${sample.filter((run) => !commits[run.instance]).length}`);
