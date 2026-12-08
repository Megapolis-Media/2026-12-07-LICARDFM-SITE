import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const uuid = '[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}';
const validId = new RegExp('^' + uuid + '$');
const validKey = new RegExp('^' + uuid + '\\.(mp3|m4a|ogg|wav|aac)$');
const maxPartBytes = 8 * 1024 * 1024;
const maxParts = 128;

async function statIfPresent(path) {
  try {
    return await stat(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

export async function createMediaStore(root) {
  const objects = join(root, 'media');
  const pending = join(root, 'uploads');
  await Promise.all([mkdir(objects, { recursive: true }), mkdir(pending, { recursive: true })]);
  const operations = new Map();

  function objectPath(key) {
    if (!validKey.test(key)) throw new Error('Invalid media key');
    return join(objects, key);
  }

  function multipart(key, uploadId) {
    const output = objectPath(key);
    if (!validId.test(uploadId)) throw new Error('Invalid upload ID');
    const folder = join(pending, uploadId);
    const metadata = join(folder, 'key');

    async function ordered(action) {
      const current = (operations.get(uploadId) ?? Promise.resolve()).then(action);
      const barrier = current.catch(() => {});
      operations.set(uploadId, barrier);
      try {
        return await current;
      } finally {
        if (operations.get(uploadId) === barrier) operations.delete(uploadId);
      }
    }

    async function checkKey() {
      if ((await readFile(metadata, 'utf8')) !== key) throw new Error('Media key does not match upload');
    }

    return {
      uploadId,

      uploadPart(partNumber, body) {
        return ordered(async () => {
          await checkKey();
          if (!Number.isInteger(partNumber) || partNumber < 1 || partNumber > maxParts) {
            throw new Error('Invalid part number');
          }
          const temporary = join(folder, randomUUID());
          const hash = createHash('sha256');
          let size = 0;
          const limit = new Transform({
            transform(chunk, _encoding, callback) {
              size += chunk.length;
              if (size > maxPartBytes) return callback(new Error('Media part is too large'));
              hash.update(chunk);
              callback(null, chunk);
            },
          });
          try {
            await pipeline(Readable.fromWeb(body), limit, createWriteStream(temporary, { flags: 'wx' }));
            if (!size) throw new Error('Empty media part');
            const etag = hash.digest('hex');
            await rename(temporary, join(folder, partNumber + '-' + etag));
            return { partNumber, etag };
          } finally {
            await rm(temporary, { force: true });
          }
        });
      },

      complete(parts) {
        return ordered(async () => {
          if (await statIfPresent(output)) return;
          await checkKey();
          if (parts.length < 1 || parts.length > maxParts) throw new Error('Invalid media part list');
          const paths = parts.map(({ partNumber, etag }, index) => {
            if (partNumber !== index + 1 || !/^[a-f0-9]{64}$/.test(etag)) {
              throw new Error('Invalid media part');
            }
            return join(folder, partNumber + '-' + etag);
          });
          const temporary = join(objects, '.' + randomUUID());
          async function* joinParts() {
            for (const path of paths) yield* createReadStream(path);
          }
          try {
            await pipeline(joinParts(), createWriteStream(temporary, { flags: 'wx' }));
            await rename(temporary, output);
          } finally {
            await rm(temporary, { force: true });
          }
          await rm(folder, { force: true, recursive: true });
        });
      },

      abort() {
        return ordered(async () => {
          if (!await statIfPresent(folder)) return;
          await checkKey();
          await rm(folder, { force: true, recursive: true });
        });
      },
    };
  }

  return {
    async createMultipartUpload(key) {
      objectPath(key);
      const uploadId = randomUUID();
      const folder = join(pending, uploadId);
      await mkdir(folder, { mode: 0o750 });
      await writeFile(join(folder, 'key'), key, { flag: 'wx' });
      return multipart(key, uploadId);
    },

    resumeMultipartUpload: multipart,

    async head(key) {
      const file = await statIfPresent(objectPath(key));
      return file?.isFile()
        ? { size: file.size, httpEtag: '"' + file.size.toString(16) + '-' + Math.floor(file.mtimeMs).toString(16) + '"' }
        : null;
    },

    async get(key, options) {
      const path = objectPath(key);
      if (!(await statIfPresent(path))?.isFile()) return null;
      const range = options?.range;
      const slice = range ? { start: range.offset, end: range.offset + range.length - 1 } : undefined;
      return { body: Readable.toWeb(createReadStream(path, slice)) };
    },
  };
}
