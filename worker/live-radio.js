const UPSTREAM = 'https://m10m128.hostingradio.ru/likardm10m128.mp3';
const HEADER_TIMEOUT_MS = 9_000;
const commonHeaders = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

function relayError(method, status, message, headers = {}) {
  return new Response(method === 'HEAD' ? null : JSON.stringify({ ok: false, error: message }), {
    status,
    headers: { ...commonHeaders, ...headers, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export async function relayLiveRadio(request, fetchUpstream = fetch) {
  const { method, signal } = request;
  if (method !== 'GET' && method !== 'HEAD') {
    return relayError(method, 405, 'Метод не поддерживается.', { Allow: 'GET, HEAD' });
  }

  const upstreamController = new AbortController();
  const abortUpstream = () => upstreamController.abort(signal.reason);
  if (signal.aborted) abortUpstream();
  else signal.addEventListener('abort', abortUpstream, { once: true, signal: upstreamController.signal });

  const timeout = setTimeout(() => upstreamController.abort(), HEADER_TIMEOUT_MS);
  let upstream;
  try {
    upstream = await fetchUpstream(UPSTREAM, {
      method,
      headers: { Accept: 'audio/mpeg', 'Cache-Control': 'no-cache' },
      redirect: 'manual',
      signal: upstreamController.signal,
    });
  } catch (error) {
    console.warn('LIKARD FM live relay upstream failed', error instanceof Error ? error.message : String(error));
    upstreamController.abort();
    return relayError(method, 502, 'Не удалось подключиться к эфиру.');
  } finally {
    clearTimeout(timeout);
  }

  const type = upstream.headers.get('Content-Type')?.split(';', 1)[0].trim().toLowerCase();
  if (upstream.redirected || upstream.status !== 200 || type !== 'audio/mpeg' || (method === 'GET' && !upstream.body)) {
    void upstream.body?.cancel().catch(() => {});
    upstreamController.abort();
    return relayError(method, 502, 'Источник эфира вернул некорректный ответ.');
  }

  return new Response(method === 'HEAD' ? null : upstream.body, {
    headers: { ...commonHeaders, 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'none' },
  });
}
