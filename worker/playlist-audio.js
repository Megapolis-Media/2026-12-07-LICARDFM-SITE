const master = {"chunks": [16777216, 16777216, 16777216, 16777216, 16777216, 16777216, 9279291], "etag": "aa7c42cc6baf5436ad21353690f36645b5982760f0abc161ebda709be281b46f"};

const offsets = [0];
for (const length of master.chunks) offsets.push(offsets.at(-1) + length);
const size = offsets.at(-1);

function readRange(value) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return null;
  const [, from, to] = match;
  const start = from ? Number(from) : Math.max(0, size - Number(to));
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  return Number.isSafeInteger(start) && Number.isSafeInteger(end) && start <= end ? { start, end } : null;
}

export function playlistAudio(request, assets) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const headers = new Headers({
    'Content-Type': 'audio/mpeg',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=3600',
    ETag: '"' + master.etag + '"',
  });
  const ifRange = request.headers.get('If-Range');
  const range = !ifRange || ifRange === headers.get('ETag') ? request.headers.get('Range') : null;
  const bounds = range ? readRange(range) : { start: 0, end: size - 1 };
  if (!bounds) {
    headers.set('Content-Range', 'bytes */' + size);
    return new Response(null, { status: 416, headers });
  }
  const { start, end } = bounds;
  const length = end - start + 1;
  headers.set('Content-Length', String(length));
  if (range) headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  const status = range ? 206 : 200;
  if (request.method === 'HEAD') return new Response(null, { status, headers });

  let index = offsets.findIndex((offset, i) => offset <= start && offsets[i + 1] > start);
  let reader, cancelled = false, skip = 0, remaining = 0;
  const stream = new ReadableStream({
    async pull(controller) {
      while (!cancelled) {
        if (!reader) {
          const offset = offsets[index];
          if (offset > end || index >= master.chunks.length) {
            controller.close();
            return;
          }
          const first = Math.max(start, offset) - offset;
          const last = Math.min(end, offsets[index + 1] - 1) - offset;
          const entireChunk = first === 0 && last === master.chunks[index] - 1;
          const url = new URL(`/assets/christmas-lounge/${index}.mp3`, request.url);
          const part = await assets.fetch(new Request(url, entireChunk ? undefined : {
            headers: { Range: `bytes=${first}-${last}` },
          }));
          if (cancelled) { await part.body?.cancel(); return; }
          if (!part.body || (part.status !== 206 && part.status !== 200)) {
            await part.body?.cancel();
            throw new Error('Playlist audio segment unavailable');
          }
          // The production asset binding may return an entire chunk for a range request.
          skip = part.status === 200 ? first : 0;
          remaining = last - first + 1;
          reader = part.body.getReader();
        }
        const { done, value } = await reader.read();
        if (cancelled) return;
        if (done) throw new Error('Playlist audio segment ended early');
        if (value.length <= skip) {
          skip -= value.length;
          continue;
        }
        const bytes = value.subarray(skip, skip + remaining);
        skip = 0;
        remaining -= bytes.length;
        controller.enqueue(bytes);
        if (!remaining) {
          const finished = reader;
          reader = null;
          index++;
          if (offsets[index] > end) controller.close();
          await finished.cancel().catch(() => {});
        }
        return;
      }
    },
    cancel(reason) {
      cancelled = true;
      return reader?.cancel(reason);
    },
  });
  if (typeof FixedLengthStream === 'function') {
    const fixed = new FixedLengthStream(length);
    stream.pipeTo(fixed.writable).catch(() => {});
    return new Response(fixed.readable, { status, headers });
  }
  return new Response(stream, { status, headers });
}
