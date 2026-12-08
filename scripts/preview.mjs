import { createReadStream } from 'node:fs';
import { readFile, readdir, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import worker from '../worker/index.js';

const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const sqlite = new DatabaseSync(':memory:');
const migrations = new URL('../drizzle/', import.meta.url);
for (const name of (await readdir(migrations)).filter(file => file.endsWith('.sql')).sort()) {
  sqlite.exec(await readFile(new URL(name, migrations), 'utf8'));
}
const executeStatement = Symbol('executeStatement');

function d1Statement(sql, args = []) {
  function execute() {
    const statement = sqlite.prepare(sql);
    if (statement.columns().length) {
      return { success: true, results: statement.all(...args), meta: {} };
    }
    const result = statement.run(...args);
    return {
      success: true,
      results: [],
      meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid) },
    };
  }

  return {
    bind: (...values) => d1Statement(sql, values),
    async first(column) {
      const row = sqlite.prepare(sql).get(...args);
      return (column === undefined ? row : row?.[column]) ?? null;
    },
    all: async () => execute(),
    run: async () => execute(),
    [executeStatement]: execute,
  };
}

const database = {
  prepare: d1Statement,
  async batch(statements) {
    sqlite.exec('BEGIN');
    try {
      const results = statements.map(statement => statement[executeStatement]());
      sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  },
};

function assetRange(header, size) {
  const parsed = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!parsed || (!parsed[1] && !parsed[2]) || size === 0) return null;
  const [, from, to] = parsed;
  const start = from ? Number(from) : Math.max(0, size - Number(to));
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) return null;
  return { start, end };
}

async function fetchAsset(input) {
  const request = input instanceof Request ? input : new Request(input);
  if (request.method !== 'HEAD' && request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url).pathname);
  } catch {
    return new Response(null, { status: 400 });
  }
  const path = resolve(publicDirectory, `.${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`);
  const local = relative(publicDirectory, path);
  if (local === '..' || local.startsWith(`..${sep}`) || isAbsolute(local)) {
    return new Response(null, { status: 404 });
  }
  const info = await stat(path).catch(() => null);
  if (!info?.isFile()) return new Response(null, { status: 404 });

  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Content-Type': types[extname(path)] ?? 'application/octet-stream',
  });
  const range = request.headers.get('Range');
  const slice = range ? assetRange(range, info.size) : undefined;
  if (range && !slice) {
    headers.set('Content-Range', `bytes */${info.size}`);
    return new Response(null, { status: 416, headers });
  }
  if (slice) headers.set('Content-Range', `bytes ${slice.start}-${slice.end}/${info.size}`);
  headers.set('Content-Length', String(slice ? slice.end - slice.start + 1 : info.size));
  const body = request.method === 'HEAD' ? null : Readable.toWeb(createReadStream(path, slice));
  return new Response(body, { status: slice ? 206 : 200, headers });
}

const env = { DB: database, ADMIN_PASSWORD: process.env.LIKARD_PREVIEW_PASSWORD, ASSETS: { fetch: fetchAsset } };
const { values } = parseArgs({
  options: {
    host: { type: 'string', default: '127.0.0.1' },
    port: { type: 'string', default: '4173' },
    strictPort: { type: 'boolean', default: false },
  },
});

function firstHeader(value) {
  return value?.split(',')[0].trim();
}

const server = createServer(async (incoming, outgoing) => {
  try {
    const protocol = firstHeader(incoming.headers['x-forwarded-proto']) === 'https' ? 'https' : 'http';
    const host = firstHeader(incoming.headers['x-forwarded-host']) ?? incoming.headers.host;
    const headers = new Headers(incoming.headers);
    headers.set('CF-Connecting-IP', incoming.socket.remoteAddress ?? '127.0.0.1');
    const method = incoming.method ?? 'GET';
    const expectsBody = method !== 'GET' && method !== 'HEAD';
    const request = new Request(`${protocol}://${host}${incoming.url}`, {
      method,
      headers,
      ...(expectsBody ? { body: Readable.toWeb(incoming), duplex: 'half' } : {}),
    });
    const response = await worker.fetch(request, env);
    for (const [name, value] of response.headers) {
      if (name !== 'set-cookie') outgoing.setHeader(name, value);
    }
    const cookies = response.headers.getSetCookie();
    if (cookies.length) outgoing.setHeader('Set-Cookie', cookies);
    outgoing.statusCode = response.status;
    if (response.body && method !== 'HEAD') {
      await pipeline(Readable.fromWeb(response.body), outgoing);
    } else {
      outgoing.end();
    }
  } catch (error) {
    if (outgoing.destroyed) return;
    console.error(error);
    if (!outgoing.headersSent) outgoing.statusCode = 500;
    outgoing.end();
  }
});

let port = Number(values.port);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid preview port');
server.on('error', error => {
  if (error.code !== 'EADDRINUSE' || values.strictPort || port === 65535) throw error;
  server.listen(++port, values.host);
});
server.on('listening', () => console.log(`Preview ready on port ${port}`));
server.listen(port, values.host);
