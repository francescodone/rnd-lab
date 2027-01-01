import { asyncBufferFromUrl, cachedAsyncBuffer, parquetMetadataAsync, parquetReadObjects } from 'hyparquet';
import { compressors } from 'hyparquet-compressors';

export const DATASET = 'nvidia/Open-SWE-Traces';
export const REVISION = 'ff9795fd83e47a856aacbbe8c3775ba5ec3100c8';

export interface FileEntry { path: string; size: number }

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Retries on network errors and server errors. When throttled (429), waits until the limit resets. */
export async function patientFetch(url: string | URL | Request, init?: RequestInit): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(180_000) });
      if (response.status !== 429 && response.status < 500) {
        if (response.status !== 206) return response;
        // Read large partial downloads here, so that a broken connection is retried too.
        return new Response(await response.arrayBuffer(), { status: 206, headers: response.headers });
      }
      if (attempt >= 5) return response;
      if (response.status === 429) {
        const reset = Number(/t=(\d+)/.exec(response.headers.get('ratelimit') ?? '')?.[1] ?? 60);
        await wait((Math.min(reset, 300) + 1) * 1000);
        continue;
      }
    } catch (error) {
      if (attempt >= 5) throw error;
    }
    await wait(1000 * 2 ** attempt);
  }
}

export async function listFiles(): Promise<FileEntry[]> {
  const response = await patientFetch(`https://huggingface.co/api/datasets/${DATASET}/tree/${REVISION}?recursive=true&limit=1000`);
  const entries = (await response.json()) as (FileEntry & { type: string })[];
  return entries
    .filter((entry) => entry.type === 'file' && entry.path.endsWith('.parquet'))
    .map(({ path, size }) => ({ path, size }))
    .sort((a, b) => a.path.localeCompare(b.path));
}

export async function openParquet(entry: FileEntry) {
  // Resolve the storage address once: otherwise every range read counts against the rate limit.
  const resolveUrl = `https://huggingface.co/datasets/${DATASET}/resolve/${REVISION}/${entry.path}`;
  const redirect = await patientFetch(resolveUrl, { method: 'HEAD', redirect: 'manual' });
  const url = redirect.headers.get('location') ?? resolveUrl;
  const file = cachedAsyncBuffer(
    await asyncBufferFromUrl({ url, byteLength: entry.size, fetch: patientFetch as typeof fetch }),
  );
  const metadata = await parquetMetadataAsync(file);
  const read = (columns: string[], rowStart?: number, rowEnd?: number) =>
    parquetReadObjects({ file, metadata, columns, rowStart, rowEnd, compressors, useOffsetIndex: rowStart !== undefined });
  return { metadata, read };
}

/** Runs tasks with limited concurrency, keeping the order of results. */
export async function mapLimit<T, R>(items: T[], limit: number, task: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await task(items[index]!, index);
    }
  }));
  return results;
}
