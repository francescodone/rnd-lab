/** Lists every TypeScript run in the dataset, without downloading the runs themselves. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { DATASET, REVISION, listFiles, mapLimit, openParquet } from './dataset.ts';

export interface IndexedRun {
  file: string; size: number; row: number;
  framework: string; model: string;
  instance: string; repo: string; run: string; resolved: number;
}

const CACHE = 'data/index-parts';
mkdirSync(CACHE, { recursive: true });
const files = await listFiles();
let done = 0;
const perFile = await mapLimit(files, 6, async (entry): Promise<IndexedRun[]> => {
  const cached = `${CACHE}/${entry.path.replaceAll('/', '_')}.json`;
  if (existsSync(cached)) { done++; return JSON.parse(readFileSync(cached, 'utf8')); }
  const { read } = await openParquet(entry);
  const rows = await read(['language', 'resolved', 'instance_id', 'repo', 'trajectory_id']);
  if (++done % 50 === 0) console.log(`${done}/${files.length} files`);
  const [, framework, model] = entry.path.split('/');
  // The first release writes "typescript", later ones "ts".
  const found = rows.flatMap((row, index) => /^(ts|typescript)$/.test(row.language)
    ? [{
      file: entry.path, size: entry.size, row: index, framework: framework!, model: model!,
      instance: row.instance_id, repo: row.repo, run: row.trajectory_id, resolved: Number(row.resolved),
    }]
    : []);
  writeFileSync(cached, JSON.stringify(found));
  return found;
});
const runs = perFile.flat();

writeFileSync('data/index.json', JSON.stringify({ dataset: DATASET, revision: REVISION, runs }));

const counts = Object.entries(Object.groupBy(runs, (run) => `${run.framework} / ${run.model}`))
  .map(([group, members]) => ({
    group, runs: members!.length,
    solved: members!.filter((run) => run.resolved === 1).length,
    unknown: members!.filter((run) => run.resolved < 0).length,
  }));
console.table(counts);
console.log(`${runs.length} TypeScript runs, ${new Set(runs.map((run) => run.repo)).size} repositories, ${new Set(runs.map((run) => run.instance)).size} tasks`);
