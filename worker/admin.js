import {mediaUpload} from './catalog.js';
import {patchProgram,readProgram} from './program.js';
import {audienceReport} from './audience.js';
import {withMetrikaToken,saveMetrikaToken} from './metrika-secret.js';
const encoder = new TextEncoder();
const cookieName = '__Host-likard-editor';
const sessionLifetime = 12 * 60 * 60;
const passwordIterations = 100_000;

const editorHeaders = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'",
  'Content-Type': 'application/json; charset=utf-8',
  'Referrer-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
};

class EditorError extends Error {
  constructor(message, status = 422) {
    super(message);
    this.status = status;
  }
}

function json(body, status = 200, cookie) {
  const headers = new Headers(editorHeaders);
  if (cookie) headers.set('Set-Cookie', cookie);
  return Response.json(body, { status, headers });
}

function sessionCookie(token, lifetime = sessionLifetime) {
  return `${cookieName}=${token}; Path=/; Max-Age=${lifetime}; HttpOnly; Secure; SameSite=Strict`;
}

function hex(bytes) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function randomHex(length) {
  return hex(crypto.getRandomValues(new Uint8Array(length)));
}

async function digest(value) {
  return hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

function equalDigest(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let i = 0; i < left.length; i++) difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return difference === 0;
}

async function passwordHash(password, salt = randomHex(16)) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const options = { name: 'PBKDF2', hash: 'SHA-256', iterations: passwordIterations, salt: encoder.encode(salt) };
  const bytes = await crypto.subtle.deriveBits(options, key, 256);
  return `${salt}$${hex(bytes)}`;
}

function isPassword(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 1024;
}

async function verifyPassword(value, hash, secret) {
  if (!isPassword(value)) return false;
  if (hash) {
    if (!/^[a-f0-9]{32}\$[a-f0-9]{64}$/.test(hash)) return false;
    return equalDigest(hash, await passwordHash(value, hash.split('$')[0]));
  }
  if (!isPassword(secret)) return false;
  const [submitted, configured] = await Promise.all([digest(value), digest(secret)]);
  return equalDigest(submitted, configured);
}

function getToken(request) {
  return request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-likard-editor=([a-f0-9]{64})(?=;|$)/)?.[1];
}

function ip(request) {
  return request.headers.get('CF-Connecting-IP') || 'unknown';
}

function nowSeconds() {
  return Math.floor(Date.now() / 1000);
}

async function getSession(request, db, now) {
  const rawToken = getToken(request);
  if (!rawToken) return null;
  return db.prepare('SELECT token, csrf FROM sessions WHERE token = ? AND expires > ?')
    .bind(await digest(rawToken), now).first();
}

export async function readSettings(db, defaults) {
  const row = await db.prepare('SELECT json FROM settings ORDER BY id DESC LIMIT 1').first();
  if (!row) return defaults;
  const saved = JSON.parse(row.json);
  if(saved.predictionHeading === "Узнайте какой волшебный момент для вас приготовил 2027") saved.predictionHeading=defaults.predictionHeading;
  return { ...defaults, ...saved, afisha: { ...defaults.afisha, ...saved.afisha } };
}

function safeText(value, label, max, { optional = false, multiline = false } = {}) {
  if (value == null && optional) return '';
  if (typeof value !== 'string') throw new EditorError(`Проверьте поле «${label}».`);
  let cleaned = value.replace(/\r\n?/g, '\n').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/g, '');
  cleaned = multiline ? cleaned.replace(/\n{3,}/g, '\n\n') : cleaned.replace(/[\t\n]+/g, ' ');
  cleaned = cleaned.trim();
  if (!cleaned && !optional) throw new EditorError(`Заполните поле «${label}».`);
  if ([...cleaned].length > max) throw new EditorError(`Поле «${label}» должно содержать не больше ${max} символов.`);
  return cleaned;
}

function lines(value, label, maxLines, maxLength, opts = {}) {
  const { optional, exactly, multiline } = opts;
  if (!Array.isArray(value) || value.length > maxLines || (exactly && value.length !== maxLines)) {
    throw new EditorError(`Проверьте поле «${label}».`);
  }
  const result = value.map((line) => safeText(line, label, maxLength, { optional: !exactly, multiline })).filter(Boolean);
  if (!result.length && !optional) throw new EditorError(`Заполните поле «${label}».`);
  return result;
}

function httpsUrl(value, label, { optional = false, matches = () => true } = {}) {
  const raw = safeText(value, label, 500, { optional });
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (raw.startsWith('https://') && !/\s/.test(raw) && !url.username && !url.password && url.protocol === 'https:' && matches(url)) {
      return url.href;
    }
  } catch {
    // Input error below.
  }
  throw new EditorError(`Проверьте HTTPS-адрес в поле «${label}».`);
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateSettings(input, current) {
  if (!isObject(input) || (input.afisha !== undefined && !isObject(input.afisha))) {
    throw new EditorError('Проверьте настройки сайта.');
  }
  const value = { ...current, ...input };
  const afisha = { ...current.afisha, ...input.afisha };
  const phone = safeText(value.phone, 'Телефон', 30);
  if (!/^[\d +()\-]+$/.test(phone) || phone.replace(/\D/g, '').length < 6) {
    throw new EditorError('Укажите телефон с цифрами, пробелами, знаком «+», скобками или дефисами.');
  }
  if (typeof value.memoryOn !== 'boolean') throw new EditorError('Проверьте настройку игры.');
  const wish = lines(value.wish, 'Пожелание', 20, 1500, { multiline: true });
  if ([...wish.join('\n\n')].length > 1500) throw new EditorError('Пожелание должно содержать не больше 1500 символов.');
  return {
    afisha: {
      brand: safeText(afisha.brand, 'Станция', 40),
      title: lines(afisha.title, 'Заголовок афиши', 3, 30),
      date: safeText(afisha.date, 'Дата эфира', 40),
      time: safeText(afisha.time, 'Время эфира', 60),
      note: lines(afisha.note, 'Подпись афиши', 2, 60, { optional: true }),
    },
    play: safeText(value.play ?? 'Включайте магию праздника', 'Кнопка запуска эфира', 40),
    stream: httpsUrl(value.stream, 'Поток радио'),
    phone,
    telegramDisplay: safeText(value.telegramDisplay, 'Подпись Telegram', 40, { optional: true }),
    telegramURL: httpsUrl(value.telegramURL, 'Ссылка Telegram', {
      optional: true,
      matches: (url) => url.host === 't.me' && /^\/[A-Za-z0-9_+]{3,64}$/.test(url.pathname) && !url.search && !url.hash,
    }),
    maxURL: httpsUrl(value.maxURL, 'Ссылка MAX', {
      optional: true,
      matches: url => url.host === 'max.ru' && url.pathname.length > 1,
    }),
    participation: lines(value.participation, 'Участие в эфире', 3, 140, { exactly: true }),
    predictionHeading: safeText(value.predictionHeading, 'Заголовок предсказаний', 120),
    predictionButton: safeText(value.predictionButton, 'Кнопка предсказаний', 50),
    predictions: lines(value.predictions, 'Предсказания', 5, 400, { exactly: true, multiline: true }),
    playlistHeading: safeText(value.playlistHeading, 'Заголовок плейлиста', 100),
    playlistText: safeText(value.playlistText, 'Текст плейлиста', 300, { optional: true, multiline: true }),
    playlistButton: safeText(value.playlistButton, 'Кнопка плейлиста', 40),
    playlistEmbed: httpsUrl(value.playlistEmbed, 'Адрес вставки Яндекс Музыки', {
      optional: true,
      matches: (url) => url.host === 'music.yandex.ru' && /^\/iframe\/.+/.test(url.pathname),
    }),
    playlistPublicURL: httpsUrl(value.playlistPublicURL, 'Публичная ссылка на плейлист', {
      optional: true,
      matches: (url) => /^music\.yandex\.(ru|com|by|kz|uz)$/.test(url.host),
    }),
    memoryOn: value.memoryOn,
    memoryHeading: safeText(value.memoryHeading, 'Заголовок игры', 100),
    wish,
    chat: safeText(value.chat, 'Текст над чатом', 300, { multiline: true }),
  };
}

async function readInput(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '') || !request.body) {
    throw new EditorError('Ожидается запрос в формате JSON.', 415);
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 131072) {
      await reader.cancel();
      throw new EditorError('Запрос слишком большой.', 413);
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    const data = JSON.parse(text + decoder.decode());
    if (isObject(data) && typeof data.action === 'string') return data;
  } catch {
    // Input error below.
  }
  throw new EditorError('Неверный запрос.', 400);
}

async function editorState(db, defaults, csrf) {
  const [settings, messages, program] = await Promise.all([
    readSettings(db, defaults),
    db.prepare('SELECT id, parent, name, text, ts, deleted, edited, editorial, image_jpeg IS NOT NULL AS photo FROM messages ORDER BY id DESC LIMIT 50').all(),
    readProgram(db),
  ]);
  return { ok: true, settings, program, messages: messages.results, csrf };
}

async function logIn(request, db, defaults, data, hash, secret, now) {
  const address = ip(request);
  const hit = await db.prepare(`INSERT INTO login_hits(ip, ts)
    SELECT ?, ? WHERE (SELECT COUNT(*) FROM login_hits WHERE ip = ? AND ts > ?) < 6`)
    .bind(address, now, address, now - 600).run();
  if (!hit.meta.changes) throw new EditorError('Слишком много попыток. Подождите 10 минут.', 429);
  await db.prepare('DELETE FROM login_hits WHERE ts <= ?').bind(now - 600).run();
  if (!(await verifyPassword(data.password, hash, secret))) throw new EditorError('Неверный пароль.', 401);
  const token = randomHex(32);
  const csrf = randomHex(32);
  const tokenDigest = await digest(token);
  const results = await db.batch([
    db.prepare('DELETE FROM sessions WHERE expires <= ?').bind(now),
    db.prepare(`INSERT INTO sessions(token, csrf, expires)
      SELECT ?, ?, ? WHERE (SELECT hash FROM admin WHERE id = 1) IS ?`)
      .bind(tokenDigest, csrf, now + sessionLifetime, hash),
  ]);
  if (!results[1].meta.changes) throw new EditorError('Пароль изменился. Войдите снова.', 401);
  return json(await editorState(db, defaults, csrf), 200, sessionCookie(token));
}

function messageId(data) {
  if (!Number.isSafeInteger(data.id) || data.id < 1) throw new EditorError('Укажите сообщение.');
  return data.id;
}

async function ensureMessageUpdate(statement) {
  if (!(await statement.run()).meta.changes) throw new EditorError('Сообщение не найдено.', 404);
}

async function changePassword(db, data, session, hash, secret, now) {
  if (!(await verifyPassword(data.currentPassword, hash, secret))) throw new EditorError('Текущий пароль указан неверно.');
  if (!isPassword(data.newPassword) || [...data.newPassword].length < 10) {
    throw new EditorError('Новый пароль должен содержать не меньше 10 и не больше 1024 символов.');
  }
  if (data.newPassword !== data.confirmPassword) throw new EditorError('Новые пароли не совпадают.');
  const nextHash = await passwordHash(data.newPassword);
  const results = await db.batch([
    db.prepare(`INSERT INTO admin (id, hash, ts)
      SELECT 1, ?, ? WHERE (SELECT hash FROM admin WHERE id = 1) IS ?
      AND EXISTS (SELECT 1 FROM sessions WHERE token = ? AND expires > ?)
      ON CONFLICT(id) DO UPDATE SET hash = excluded.hash, ts = excluded.ts`)
      .bind(nextHash, now, hash, session.token, now),
    db.prepare('DELETE FROM sessions WHERE token <> ? AND (SELECT hash FROM admin WHERE id = 1) = ?')
      .bind(session.token, nextHash),
  ]);
  if (!results[0].meta.changes) throw new EditorError('Сессия устарела. Войдите снова.', 401);
}

async function saveSettings(db, settings, request, now) {
  await db.prepare('INSERT INTO settings (json, ts, who) VALUES (?, ?, ?)')
    .bind(JSON.stringify(settings), now, ip(request)).run();
}

export async function editorUpload(request,env){
  if(request.method!=='POST')return json({ok:false,error:'Ожидается POST.'},405);
  const session=await getSession(request,env.DB,nowSeconds());
  if(!session)return json({ok:false,error:'Войдите в кабинет.'},401);
  if(request.headers.get('Origin')!==new URL(request.url).origin||request.headers.get('X-CSRF-Token')!==session.csrf)return json({ok:false,error:'Обновите страницу кабинета.'},403);
  return mediaUpload(request,env);
}
export async function editorApi(request, env, defaults) {
  try {
    const db = env.DB;
    const now = nowSeconds();
    if (request.method !== 'GET' && request.method !== 'POST') throw new EditorError('Метод не поддерживается.', 405);
    const hash = (await db.prepare('SELECT hash FROM admin WHERE id = 1').first())?.hash ?? null;
    const secret = env.ADMIN_PASSWORD;
    if (!hash && !isPassword(secret)) throw new EditorError('Настройте секрет ADMIN_PASSWORD для входа в кабинет.', 503);

    if (request.method === 'POST') {
      const origin = request.headers.get('Origin');
      if (origin && new URL(request.url).origin !== origin) throw new EditorError('Запрос с другого сайта отклонён.', 403);
    }
    const data = request.method === 'POST' ? await readInput(request) : null;
    if (data?.action === 'login') return await logIn(request, db, defaults, data, hash, secret, now);

    const session = await getSession(request, db, now);
    if (!session) throw new EditorError('Войдите в кабинет.', 401);
    if (!data) return json(await editorState(db, defaults, session.csrf));
    if (request.headers.get('X-CSRF-Token') !== session.csrf) {
      throw new EditorError('Запрос не подтверждён. Обновите страницу и повторите.', 403);
    }

    switch (data.action) {
      case 'save_program':{
        try{return json({ok:true,program:await patchProgram(db,data.patch)});}catch(e){throw new EditorError(e.message);}
      }
      case 'set_metrika_token':{
        if(typeof data.token!=='string'||data.token.length>2048||data.token.length<12)throw new EditorError('Введите OAuth-токен с доступом к статистике.');
        await saveMetrikaToken(env,data.token);return json({ok:true});
      }
      case 'survey_results': {
        const {results}=await db.prepare('SELECT title_key, MIN(title) AS title, COUNT(*) AS votes FROM song_survey GROUP BY title_key ORDER BY votes DESC, title_key').all();
        return json({ok:true,tracks:results});
      }
      case 'report':{
        const report=await audienceReport(db,await withMetrikaToken(env),await readProgram(db),data.from,data.to);
        if(!report)throw new EditorError('Выберите период до 366 дней, заканчивающийся не позже сегодняшнего дня.');
        return json(report);
      }
      case 'chat_page':{
        const before=Number(data.before)||Number.MAX_SAFE_INTEGER;
        const {results}=await db.prepare('SELECT id,parent,name,text,ts,deleted,edited,editorial,image_jpeg IS NOT NULL AS photo FROM messages WHERE id<? ORDER BY id DESC LIMIT 50').bind(before).all();
        return json({ok:true,messages:results});
      }
      case 'reply':{
        const text=safeText(data.text,'Ответ',500,{multiline:true});
        if(!['Редакция','ЛИКАРД FM'].includes(data.author)||!/^[-a-f0-9]{36}$/.test(data.key||''))throw new EditorError('Проверьте подпись и ключ ответа.');
        const id=messageId(data);
        const result=await db.prepare(`INSERT INTO messages(parent,name,text,ts,ip,ikey,editorial) SELECT id,?,?,?,'',?,1 FROM messages WHERE id=? AND deleted=0 ON CONFLICT(ikey) DO NOTHING`).bind(data.author,text,now,'editor:'+data.key,id).run();
        if(!result.meta.changes&&!(await db.prepare('SELECT id FROM messages WHERE ikey=?').bind('editor:'+data.key).first()))throw new EditorError('Сообщение уже удалено.');
        return json({ok:true});
      }
      case 'logout':
        await db.prepare('DELETE FROM sessions WHERE token = ?').bind(session.token).run();
        return json({ ok: true }, 200, sessionCookie('', 0));
      case 'save_settings': {
        const settings = validateSettings(data.settings, await readSettings(db, defaults));
        await saveSettings(db, settings, request, now);
        break;
      }
      case 'reset_settings':
        await saveSettings(db, defaults, request, now);
        break;
      case 'moderate':
      case 'delete': {
        if (data.action === 'moderate' && data.status !== 'approved' && data.status !== 'hidden') {
          throw new EditorError('Выберите действие для сообщения.');
        }
        const deleted = Number(data.action === 'delete' || data.status === 'hidden');
        await ensureMessageUpdate(db.prepare('UPDATE messages SET deleted = ? WHERE id = ?').bind(deleted, messageId(data)));
        break;
      }
      case 'edit_message': {
        const name = safeText(data.name, 'Имя', 40);
        const text = safeText(data.text, 'Сообщение', 500, { multiline: true });
        await ensureMessageUpdate(db.prepare('UPDATE messages SET name = ?, text = ?, edited = 1 WHERE id = ?')
          .bind(name, text, messageId(data)));
        break;
      }
      case 'change_password':
        await changePassword(db, data, session, hash, secret, now);
        break;
      default:
        throw new EditorError('Неизвестное действие.', 400);
    }
    return json(await editorState(db, defaults, session.csrf));
  } catch (error) {
    if (error instanceof EditorError) return json({ ok: false, error: error.message }, error.status);
    return json({ ok: false, error: 'Кабинет временно недоступен. Попробуйте ещё раз.' }, 503);
  }
}
