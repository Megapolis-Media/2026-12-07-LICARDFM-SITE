import { playlistAudio } from './playlist-audio.js';
import { collect } from './audience.js';
import { readProgram } from './program.js';
import { mediaRead } from './catalog.js';
import { editorUpload, editorApi, readSettings } from './admin.js';
import { relayLiveRadio } from './live-radio.js';

const entranceHashes = new Set([
  '789b38421741083fa1b6731bee4fcdc9d4da6a1e84365157db4dcfdaaf12c476',
  'ca10020ff5e5a404f35585e3baa3f9e5b1bf016fb183d2e79881c1d17ad03ed5',
  '3e8660b6116e90118ba64ba0603bd4d290fb21df0839c578c41521a4f88f13ef',
  'b4442bc3b02b4db00199eb26d4ad5ac2d2b1db7da979e25f3ecc0f7564b94af4',
  '49f97e630ba2f48c3d1c362b0efeaab585e9dd0b44a17be38fb43968adee709d',
  'b39028b610ac34c43f7471c7a4e8b6c92cdc33e268e821057ef002948d8c1132',
  'e84e9056555fb0e5121b4f95e20527b21eefe0c8bad2bab1113d402fdb1cadb3',
  '03b9e5874db13e63de3b6a1f55c49caf4e5efefcd5bc8ec44649ccf585d12712',
]);

async function checkEntrance(request) {
  if (request.method !== 'POST') return fail('Метод не поддерживается.', 405);
  let input;
  try {
    input = await readChatBody(request, 512);
  } catch {
    return fail('Проверьте пароль.', 400);
  }
  if (typeof input?.password !== 'string') return fail('Введите пароль.', 400);
  const bytes = new TextEncoder().encode(input.password.trim());
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const hash = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
  return entranceHashes.has(hash) ? json({ ok: true }) : fail('Неверный пароль.', 403);
}

const editorHeaders = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
};

const allowedEditorAssets = new Set(['/editor/index.html', '/editor/editor.css', '/editor/editor.js','/editor/catalog.js','/editor/catalog.css','/editor/reports.js','/editor/reports.css']);
const messageColumns = 'id, parent, name, text, ts, deleted, edited, editorial, image_jpeg IS NOT NULL AS has_image';
const PHOTO_BYTES = 640 * 1024;
const PHOTO_BASE64_LENGTH = Math.ceil(PHOTO_BYTES / 3) * 4;
const MAX_CHAT_BODY = PHOTO_BASE64_LENGTH + 10_000;

function json(value, status = 200) {
  return Response.json(value, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

function fail(error, status) {
  return json({ ok: false, error }, status);
}

function clean(value, maxLength, multiline = false) {
  if (typeof value !== 'string') return '';
  const normalized = value.replace(/\r\n?/g, '\n')
    .replace(/[\x00-\x09\x0B-\x1F\x7F-\x9F]/g, '');
  const lines = multiline ? normalized.replace(/\n{3,}/g, '\n\n') : normalized.replace(/\s+/gu, ' ');
  return Array.from(lines.trim()).slice(0, maxLength).join('');
}

function publicMessage({ has_image: hasImage, ...row }) {
  return {
    ...row,
    name: row.deleted ? '' : row.name,
    text: row.deleted ? '' : row.text,
    deleted: Boolean(row.deleted),
    edited: Boolean(row.edited),
    ...(hasImage && !row.deleted ? { image: `/api/chat-photo.php?id=${row.id}` } : {}),
  };
}

async function readChatBody(request, limit = MAX_CHAT_BODY) {
  if (Number(request.headers.get('Content-Length')) > limit) return;
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError('Empty chat request');
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(body + decoder.decode());
      bytes += value.byteLength;
      if (bytes > limit) {
        void reader.cancel().catch(() => {});
        return;
      }
      body += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

function jpegBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function chatPhoto(request, db) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return fail('Метод не поддерживается.', 405);
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isSafeInteger(id) || id < 1) return fail('Фото не найдено.', 404);
  const photo = await db.prepare('SELECT image_jpeg FROM messages WHERE id = ? AND deleted = 0')
    .bind(id).first('image_jpeg');
  if (!photo) return fail('Фото не найдено.', 404);
  const bytes = jpegBytes(photo);
  return new Response(request.method === 'HEAD' ? null : bytes, {
    headers: {
      'Cache-Control': 'no-store',
      'Content-Length': String(bytes.byteLength),
      'Content-Type': 'image/jpeg',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

async function chat(request, db) {
  const url = new URL(request.url);
  if (request.method === 'GET') {
    const requestedLimit = Number.parseInt(url.searchParams.get('limit') ?? '200', 10);
    const limit = Number.isFinite(requestedLimit) ? Math.min(300, Math.max(1, requestedLimit)) : 200;
    const { results } = await db.prepare(`SELECT ${messageColumns} FROM messages ORDER BY id DESC LIMIT ?`)
      .bind(limit).all();
    return json({ ok: true, messages: results.reverse().map(publicMessage) });
  }
  if (request.method !== 'POST') return fail('Метод не поддерживается.', 405);

  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return fail('Запрос с другого сайта отклонён.', 403);
  let input;
  try {
    input = await readChatBody(request);
  } catch {
    return fail('Неверный запрос.', 400);
  }
  if (input === undefined) return fail('Слишком большое сообщение или фото.', 413);
  const name = clean(input?.name, 40);
  const text = clean(input?.text, 500, true);
  const key = input?.key;
  if (typeof key !== 'string' || !/^[A-Za-z0-9_-]{8,64}$/.test(key)) return fail('Неверный ключ отправки.', 400);
  const image = input?.image ?? null;
  if (!name || (!text && !image)) return fail('Укажите имя и напишите сообщение или прикрепите фото.', 422);
  if (image !== null) {
    if (typeof image !== 'string') return fail('Прикрепите фото в формате JPEG.', 422);
    if (image.length > PHOTO_BASE64_LENGTH) return fail('Фото слишком большое.', 413);
    if (image.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(image)) {
      return fail('Прикрепите фото в формате JPEG.', 422);
    }
    const bytes = jpegBytes(image);
    const size = bytes.byteLength;
    if (size > PHOTO_BYTES) return fail('Фото слишком большое.', 413);
    if (size < 6 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff ||
      bytes[size - 2] !== 0xff || bytes[size - 1] !== 0xd9) {
      return fail('Прикрепите фото в формате JPEG.', 422);
    }
  }
  const lookup = () => db.prepare(`SELECT ${messageColumns} FROM messages WHERE ikey = ?`).bind(key).first();
  const previous = await lookup();
  if (previous) return json({ ok: true, repeat: true, message: publicMessage(previous) });
  const ip = request.headers.get('CF-Connecting-IP') || '';
  const now = Math.floor(Date.now() / 1000);
  const parent = Number.isSafeInteger(input.parent) && input.parent > 0 ? input.parent : null;
  const [insert] = await db.batch([
    db.prepare(`INSERT INTO messages (parent, name, text, ts, ip, ikey, image_jpeg)
      SELECT (SELECT id FROM messages WHERE id = ?), ?, ?, ?, ?, ?, ?
      WHERE (SELECT COUNT(*) FROM hits WHERE ip = ? AND ts > ?) < 6
      ON CONFLICT(ikey) DO NOTHING RETURNING ${messageColumns}`)
      .bind(parent, name, text, now, ip, key, image, ip, now - 60),
    db.prepare('INSERT INTO hits (ip, ts) SELECT ?, ? WHERE changes() = 1').bind(ip, now),
    db.prepare('DELETE FROM hits WHERE ts <= ?').bind(now - 120),
  ]);
  if (insert.results.length) return json({ ok: true, message: publicMessage(insert.results[0]) });
  const concurrent = await lookup();
  if (concurrent) return json({ ok: true, repeat: true, message: publicMessage(concurrent) });
  return fail('Слишком часто. Подождите минуту и отправьте ещё раз.', 429);
}

function withEditorHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(editorHeaders)) headers.set(name, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

let defaultsPromise;
function defaultsFor(request, env) {
  if (!defaultsPromise) {
    defaultsPromise = env.ASSETS.fetch(new URL('/assets/content.json', request.url)).then(response => {
      if (!response.ok) throw new Error('Default content unavailable');
      return response.json();
    }).catch(error => {
      defaultsPromise = undefined;
      throw error;
    });
  }
  return defaultsPromise;
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    try {
      if (path === '/api/entrance') return await checkEntrance(request);
      if (path === '/api/settings.php') {
        if (request.method !== 'GET') return fail('Метод не поддерживается.', 405);
        const defaults = await defaultsFor(request, env);
        const [base,program]=await Promise.all([readSettings(env.DB, defaults).catch(()=>defaults),readProgram(env.DB).catch(()=>undefined)]);
        const settings={...base,program};
        return json({ ok: true, settings });
      }
      if(path==='/api/metrika-pixel'){
        if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
        const {counter}=await readProgram(env.DB);
        const headers={'Cache-Control':'no-store'};
        if(!/^[1-9]\d{0,14}$/.test(counter))return new Response(null,{status:204,headers});
        headers.Location='https://mc.yandex.ru/watch/'+counter;
        return new Response(null,{status:302,headers});
      }
      if(path==='/editor/media')return withEditorHeaders(await editorUpload(request,env));
      if(path.startsWith('/api/media/'))return mediaRead(request,env);
      if(path==='/api/audience')return collect(request,env.DB);
      if (path === '/api/christmas-lounge.mp3') return playlistAudio(request, env.ASSETS);
      if (path === '/api/live.mp3') return await relayLiveRadio(request);
      if (path === '/api/song-survey') {
        if(request.method!=='POST') return fail('Метод не поддерживается.',405);
        const origin=request.headers.get('Origin');
        if(origin && origin!==new URL(request.url).origin) return fail('Запрос отклонён.',403);
        let answer;
        try { answer=await readChatBody(request,2048); } catch { return fail('Проверьте ответ.',400); }
        if(answer===undefined) return fail('Ответ слишком длинный.',413);
        const title=typeof answer?.title==='string'?answer.title.normalize('NFC').replace(/\s+/gu,' ').trim():'';
        if(!title || [...title].length>160 || /[\u0000-\u001f]/u.test(title) ||
           !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(answer?.key||''))
          return fail('Введите название песни длиной до 160 символов.',400);
        const program=await readProgram(env.DB);
        if(program.sections.play===false) return fail('Опрос сейчас закрыт.',403);
        await env.DB.prepare('INSERT INTO song_survey(request_id,title,title_key) VALUES(?,?,?) ON CONFLICT(request_id) DO NOTHING')
          .bind(answer.key,title,title.toLocaleLowerCase('ru')).run();
        return json({ok:true});
      }
      if (path === '/api/chat.php') {
        if(request.method==='POST'){
          const stored=await env.DB.prepare("SELECT value FROM program WHERE key='sections'").first('value');
          if(stored&&JSON.parse(stored).mail===false)return fail('Чат сейчас закрыт.',403);
        }
        return await chat(request,env.DB);
      }
      if (path === '/api/chat-photo.php') return await chatPhoto(request, env.DB);
      if (path === '/editor/api') {
        const defaults = await defaultsFor(request, env);
        return withEditorHeaders(await editorApi(request, env, defaults));
      }
      if (['GET', 'HEAD'].includes(request.method)) {
        if (path === '/editor' || path === '/editor/' || path === '/admin/') {
          const adminUrl = new URL(request.url);
          adminUrl.pathname = '/admin';
          return Response.redirect(adminUrl, 308);
        }
        if (path === '/admin') {
          const editorPage = new Request(new URL('/editor/index.html', request.url), { method: request.method });
          return withEditorHeaders(await env.ASSETS.fetch(editorPage));
        }
      }
      if (allowedEditorAssets.has(path)) return withEditorHeaders(await env.ASSETS.fetch(request));
      return await env.ASSETS.fetch(request);
    } catch (error) {
      console.error('LIKARD FM', path, error?.message);
      const response = fail('Сервер временно недоступен. Попробуйте ещё раз.', 503);
      return path === '/admin' || path.startsWith('/editor/') ? withEditorHeaders(response) : response;
    }
  },
};
