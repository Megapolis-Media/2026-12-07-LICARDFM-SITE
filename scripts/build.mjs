import { cp, mkdir, rm, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
await rm(dist, { recursive: true, force: true });
await mkdir(new URL('server/', dist), { recursive: true });
await cp(new URL('../worker/', import.meta.url), new URL('server/', dist), { recursive: true });
await cp(new URL('../public/', import.meta.url), new URL('client/', dist), { recursive: true });
await writeFile(new URL('server/wrangler.json', dist), JSON.stringify({
  name: 'likard-fm',
  main: 'index.js',
  compatibility_date: '2026-12-01',
  assets: { directory: '../client', binding: 'ASSETS', run_worker_first: true },
}, null, 2));
