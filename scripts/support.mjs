import { createHash, createHmac } from 'node:crypto';

const PROOF = '/.well-known/support-bridge.json';
const BROWSER_LIMIT = 32 * 1024;
const API_LIMIT = 1024 * 1024;
const TOKEN = /^sw_session_[A-Za-z0-9_-]{16,192}$/;
const capabilities = ['identity', 'tickets', 'messages', 'polling', 'guest-recovery'];
const noStore = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };

export function isSupportPath(path) {
  return path === PROOF || path.startsWith('/support-api/');
}

function reply(payload, status = 200, cookie) {
  return Response.json(payload, { status, headers: { ...noStore, ...(cookie ? { 'Set-Cookie': cookie } : {}) } });
}

function fail(status, message, code) {
  throw Object.assign(new Error(message), { status, code });
}

async function readJson(body, max, status) {
  const reader = body?.getReader();
  if (!reader) return {};
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        void reader.cancel().catch(() => {});
        fail(status === 502 ? 502 : 413, 'Слишком большой запрос или ответ.');
      }
      chunks.push(value);
    }
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!value || Array.isArray(value) || typeof value !== 'object') fail(status, 'Некорректный JSON.');
    return value;
  } catch (error) {
    if (error.status) throw error;
    fail(status, 'Некорректный JSON.');
  } finally {
    reader.releaseLock();
  }
}

function query(url, allowed) {
  const result = new URLSearchParams();
  for (const [name, pattern] of Object.entries(allowed)) {
    const value = url.searchParams.get(name);
    if (value === null) continue;
    if (!pattern.test(value)) fail(400, 'Некорректный параметр запроса.');
    result.set(name, value);
  }
  return result.size ? '?' + result : '';
}

export function configureSupport({ apiKey, siteOrigin, supportUrl = 'https://help.megapolis.media/websites', production = false } = {}) {
  if (!apiKey?.trim()) return null;
  const origin = new URL(siteOrigin);
  const api = new URL(supportUrl);
  const urls = [origin, api];
  if (origin.pathname !== '/' || urls.some(url =>
    !['http:', 'https:'].includes(url.protocol) || (production && url.protocol !== 'https:') ||
    url.username || url.password || url.search || url.hash)) {
    throw new Error('Проверьте HTTPS origin и серверную конфигурацию поддержки.');
  }
  const base = api.origin + api.pathname.replace(/\/+$/, '') + '/api/v1';
  const secure = origin.protocol === 'https:';
  const cookieName = secure ? '__Host-licard-support' : 'licard_support';
  const cookie = (token, age = 31536000) =>
    cookieName + '=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + age + (secure ? '; Secure' : '');
  const apiKeyHash = createHash('sha256').update(apiKey.trim()).digest('hex');
  let minute = 0;
  const byClient = new Map();

  function limit(clientIP, recovery) {
    const currentMinute = Math.floor(Date.now() / 60000);
    if (currentMinute !== minute) {
      minute = currentMinute;
      byClient.clear();
    }
    const ip = String(clientIP || 'unknown');
    const key = byClient.has(ip) || byClient.size < 8192 ? ip : 'shared-limit';
    const counts = byClient.get(key) || { total: 0, recovery: 0 };
    counts.total += 1;
    if (recovery) counts.recovery += 1;
    byClient.set(key, counts);
    if (counts.total > 120 || counts.recovery > 12) fail(429, 'Слишком много запросов. Попробуйте позже.');
  }

  async function upstream(path, { method = 'GET', body, token } = {}) {
    const response = await fetch(base + path, {
      method,
      signal: AbortSignal.timeout(10000),
      redirect: 'error',
      headers: {
        Authorization: 'Bearer ' + apiKey.trim(),
        'X-Support-Origin': origin.origin,
        Accept: 'application/json',
        ...(token ? { 'X-Support-Session': token } : {}),
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const data = await readJson(response.body, API_LIMIT, 502);
    if (!response.ok) {
      const code = typeof data.code === 'string' && /^[A-Z0-9_]{1,60}$/.test(data.code) ? data.code : undefined;
      const status = code === 'INTEGRATION_UNAUTHORIZED' || response.status >= 500 ? 502 : response.status;
      fail(status, typeof data.error === 'string' ? data.error : 'Ошибка платформы поддержки.', code);
    }
    return data;
  }

  function visitorResult({ visitor, visitorToken }, shouldSetCookie = false) {
    if (visitor?.kind !== 'guest' || (shouldSetCookie && !TOKEN.test(visitorToken))) fail(502, 'Некорректная сессия.');
    const { email, ...visibleVisitor } = visitor;
    return reply({ visitor: visibleVisitor }, 200, shouldSetCookie ? cookie(visitorToken) : undefined);
  }

  async function handle(request, clientIP) {
    const url = new URL(request.url);
    const { pathname } = url;
    const { method } = request;
    if (pathname === '/support-api/config' && method === 'GET') return reply({ enabled: true });
    if (pathname === PROOF && method === 'GET') {
      const challenge = url.searchParams.get('challenge');
      if (!/^[A-Za-z0-9_-]{8,128}$/.test(challenge || '')) return reply({ error: 'Некорректный challenge.' }, 400);
      const proof = createHmac('sha256', apiKeyHash).update(challenge + '\n' + origin.origin).digest('hex');
      return reply({ protocol: 'support-websites', version: '1.0', origin: origin.origin, challenge, capabilities, proof });
    }

    try {
      if (!['GET', 'POST'].includes(method)) fail(405, 'Метод не поддерживается.');
      limit(clientIP, pathname === '/support-api/session/recover');
      let body = {};
      if (method === 'POST') {
        if (request.headers.get('origin') !== origin.origin) fail(403, 'Origin сайта не совпадает.');
        if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) fail(415, 'Требуется JSON.');
        body = await readJson(request.body, BROWSER_LIMIT, 400);
      }
      const rawCookie = request.headers.get('cookie')?.split(';').map(part => part.trim())
        .find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
      const token = TOKEN.test(rawCookie || '') ? rawCookie : null;
      const route = pathname.slice('/support-api'.length);
      const post = (path, data, activeToken) => upstream(path, { method: 'POST', body: data, token: activeToken });

      if (route === '/session' && method === 'POST') {
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const email = typeof body.email === 'string' ? body.email.trim() : '';
        if (!name || name.length > 120 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          fail(400, 'Укажите имя и корректный email.');
        }
        return visitorResult(await post('/sessions', { kind: 'guest', name, email }, token), true);
      }
      if (route === '/session/recover' && method === 'POST') {
        const recoveryCode = typeof body.recoveryCode === 'string' ? body.recoveryCode.trim().toUpperCase() : '';
        if (!/^[A-HJ-NP-Z2-9]{4}$/.test(recoveryCode)) fail(400, 'Введите код из четырёх символов.');
        return visitorResult(await post('/sessions/recover', { recoveryCode }), true);
      }
      if (route === '/session/logout' && method === 'POST') return reply({ ok: true }, 200, cookie('', 0));
      if (!token) fail(401, 'Начните гостевой чат или восстановите его по коду.', 'SESSION_INVALID');
      if (route === '/session' && method === 'GET') return visitorResult(await upstream('/sessions/me', { token }));
      if (route === '/session/recovery-code' && method === 'POST') return reply(await post('/sessions/recovery-code', {}, token));
      if (route === '/session/forget' && method === 'POST') return reply(await post('/sessions/revoke', {}, token), 200, cookie('', 0));
      if (route === '/tickets' && method === 'GET') {
        return reply(await upstream('/tickets' + query(url, { before: /^[1-9]\d*$/, limit: /^(?:[1-9]\d?|100)$/ }), { token }));
      }
      if (route === '/tickets' && method === 'POST') {
        const { subject, body: text, clientRequestId } = body;
        return reply(await post('/tickets', { subject, body: text, clientRequestId }, token), 201);
      }
      const ticket = /^\/tickets\/([1-9]\d*)\/(messages|rating)$/.exec(route);
      if (ticket?.[2] === 'messages' && method === 'GET') {
        return reply(await upstream(route + query(url, { after: /^\d+$/ }), { token }));
      }
      if (ticket?.[2] === 'messages' && method === 'POST') {
        const { body: text, clientMessageId } = body;
        return reply(await post(route, { body: text, clientMessageId }, token), 201);
      }
      if (ticket?.[2] === 'rating' && method === 'POST') {
        const { rating, comment } = body;
        return reply(await post(route, { rating, comment }, token));
      }
      return reply({ error: 'Маршрут не найден.' }, 404);
    } catch (error) {
      const status = error.status || 502;
      const message = status >= 500 ? 'Не удалось связаться с поддержкой.' : error.message;
      const expired = error.code === 'SESSION_INVALID' && (status === 401 || status === 410);
      return reply({ error: message, ...(error.code ? { code: error.code } : {}) }, status, expired ? cookie('', 0) : undefined);
    }
  }

  return {
    handle,
    register: () => upstream('/register', { method: 'POST', body: { origin: origin.origin, name: 'ЛИКАРД FM' } }),
  };
}

export function supportOptions(env) {
  return {
    apiKey: env.SUPPORT_API_KEY,
    siteOrigin: env.LIKARD_ORIGIN,
    supportUrl: env.SUPPORT_API_URL,
    production: Boolean(env.LIKARD_DATA_DIR),
  };
}
