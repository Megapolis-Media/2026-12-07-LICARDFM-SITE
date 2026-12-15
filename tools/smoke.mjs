import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const project = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
const [
  workerPath = project + '/worker/index.js',
  schemaPath = project + '/drizzle',
  publicPath = project + '/public',
] = process.argv.slice(2);
const worker = (await import(pathToFileURL(resolve(workerPath)).href)).default;
assert.equal(typeof worker?.fetch, 'function', 'Worker exports a fetch handler');

class Statement {
  constructor(sqlite, sql, bindings = []) {
    this.sqlite = sqlite;
    this.sql = sql;
    this.bindings = bindings;
  }

  bind(...bindings) {
    return new Statement(this.sqlite, this.sql, bindings);
  }

  execute(mode) {
    const prepared = this.sqlite.prepare(this.sql);
    if (mode === 'run') {
      const result = prepared.run(...this.bindings);
      return {
        success: true,
        meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid) },
        results: [],
      };
    }
    const before = this.sqlite.prepare('SELECT total_changes() AS count').get().count;
    const results = prepared.all(...this.bindings);
    const after = this.sqlite.prepare('SELECT total_changes() AS count, last_insert_rowid() AS id').get();
    return {
      success: true,
      results,
      meta: { changes: Number(after.count - before), last_row_id: Number(after.id) },
    };
  }

  async first(column) {
    const prepared = this.sqlite.prepare(this.sql);
    const record = prepared.get(...this.bindings);
    if (!record) return null;
    return column ? record[column] : record;
  }

  async all() {
    return this.execute('all');
  }

  async raw({ columnNames = false } = {}) {
    const prepared = this.sqlite.prepare(this.sql);
    prepared.setReturnArrays(true);
    const rows = prepared.all(...this.bindings);
    if (columnNames) rows.unshift(prepared.columns().map((column) => column.name));
    return rows;
  }

  async run() {
    return this.execute('run');
  }
}

class D1 {
  constructor(sqlite) {
    this.sqlite = sqlite;
  }

  prepare(sql) {
    return new Statement(this.sqlite, sql);
  }

  async batch(statements) {
    this.sqlite.exec('BEGIN');
    try {
      const results = statements.map((statement) => statement.execute('all'));
      this.sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      this.sqlite.exec('ROLLBACK');
      throw error;
    }
  }

  async exec(sql) {
    this.sqlite.exec(sql);
    return { count: 1, duration: 0 };
  }

  withSession() {
    return this;
  }
}

const assetsDirectory = resolve(publicPath);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};
const assets = {
  async fetch(input, init) {
    const request = new Request(input, init);
    const { pathname } = new URL(request.url);
    const filename = resolve(assetsDirectory, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
    if (!filename.startsWith(assetsDirectory + sep)) return new Response('Not found', { status: 404 });
    try {
      const details = await stat(filename);
      if (!details.isFile()) return new Response('Not found', { status: 404 });
      return new Response(request.method === 'HEAD' ? null : await readFile(filename), {
        headers: {
          'Content-Type': mime[extname(filename)] ?? 'application/octet-stream',
          'Content-Length': String(details.size),
        },
      });
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return new Response('Not found', { status: 404 });
      throw error;
    }
  },
};

const sqlite = new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys = ON');
if ((await stat(schemaPath)).isDirectory()) {
  for (const name of (await readdir(schemaPath)).filter(file => file.endsWith('.sql')).sort()) {
    sqlite.exec(await readFile(resolve(schemaPath, name), 'utf8'));
  }
} else {
  sqlite.exec(await readFile(schemaPath, 'utf8'));
}
const initialPassword = ['Smoke', 'local', crypto.randomUUID()].join('-');
const newPassword = ['Smoke', 'rotated', crypto.randomUUID()].join('-');
const environment = { DB: new D1(sqlite), ASSETS: assets, ADMIN_PASSWORD: initialPassword };
const origin = 'https://likard-smoke.invalid';
const editorPath = '/editor/api';
const chatPath = '/api/chat.php';
const settingsPath = '/api/settings.php';
const context = { waitUntil() {}, passThroughOnException() {} };

function send(path, options = {}) {
  const { body, cookie, csrf, env = environment, ip = '192.0.2.1', headers } = options;
  return worker.fetch(new Request(origin + path, {
    method: options.method ?? (body === undefined ? 'GET' : 'POST'),
    headers: {
      'cf-connecting-ip': ip,
      'x-forwarded-for': ip,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json', Origin: origin }),
      ...(cookie ? { Cookie: cookie } : {}),
      ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }), env, context);
}

async function json(path, options, expectedStatus = 200) {
  const response = await send(path, options);
  assert.equal(response.status, expectedStatus, path + ' → ' + response.status + ': ' + await response.clone().text());
  const contentType = response.headers.get('content-type');
  assert.match(contentType ?? '', /application\/json/i, path + ' returns JSON');
  return response.json();
}

async function test(label, verify) {
  try {
    await verify();
    process.stdout.write('OK ' + label + '\n');
  } catch (error) {
    throw new Error(label, { cause: error });
  }
}

let initialSettings;
await test('public page, media metadata and default settings', async () => {
  const page = await send('/');
  assert.equal(page.status, 200);
  assert.match(await page.text(), /ЛИКАРД FM/);
  const clip = await send('/assets/marie_play.mp4', { method: 'HEAD' });
  assert.equal(clip.status, 200);
  assert.match(clip.headers.get('content-type'), /video\/mp4/);
  initialSettings = (await json(settingsPath)).settings;
  assert.equal(initialSettings.afisha.date, '18 декабря');
  assert.equal(initialSettings.playlistEmbed, null);
  assert.equal(initialSettings.program.counter,'98907873');
  assert.equal((await send('/api/metrika-pixel')).headers.get('location'),'https://mc.yandex.ru/watch/98907873');
  const fallback = await json(settingsPath, { env: { ASSETS: assets } });
  assert.equal(fallback.settings.afisha.date, initialSettings.afisha.date);
});

let originalPost;
const chatIp = '192.0.2.8';
await test('chat insertion, text normalization, idempotency, replies and validation', async () => {
  const empty = await json(chatPath);
  assert.deepEqual(empty.messages, []);
  const message = {
    name: '  Проверка 🕯 '.padEnd(75, 'я'),
    text: 'Театральная почта\u0000\n\n\n\n<script>тест</script>' + 'я'.repeat(530),
    key: 'smoke-message-first',
  };
  const chat = async (body, status) => json(chatPath, { body, ip: chatIp }, status);
  const result = await chat(message);
  assert.equal(result.ok, true);
  originalPost = result.message;
  assert.equal([...originalPost.name].length, 40);
  assert.equal([...originalPost.text].length, 500);
  assert.match(originalPost.text, /почта\n\n<script>тест<\/script>/);
  assert.doesNotMatch(originalPost.text, /\u0000/);
  const duplicate = await chat(message);
  assert.equal(duplicate.repeat, true);
  assert.equal(duplicate.message.id, originalPost.id);
  const reply = (await chat({
    name: 'Проверка ответа',
    text: 'Ответ на письмо',
    parent: originalPost.id,
    key: 'smoke-message-reply',
  })).message;
  assert.equal(reply.parent, originalPost.id);
  assert.deepEqual((await json(chatPath + '?limit=1')).messages.map(({ id }) => id), [reply.id]);
  assert.deepEqual((await json(chatPath)).messages.map(({ id }) => id), [originalPost.id, reply.id]);
  await chat({ name: 'Автор', text: 'Письмо', key: '?' }, 400);
  await chat({ name: '', text: 'Письмо', key: 'smoke-bad-message' }, 422);
});

await test('chat rate limit of six independent messages per IP per minute', async () => {
  const ip = '192.0.2.9';
  for (let index = 0; index < 6; index++) {
    await json(chatPath, { body: { name: 'Проверка лимита', text: 'Письмо', key: 'smoke-rate-' + index }, ip });
  }
  await json(chatPath, { body: { name: 'Проверка лимита', text: 'Лишнее письмо', key: 'smoke-rate-6' }, ip }, 429);
  const repeated = await json(chatPath, { body: { name: 'Проверка лимита', text: 'Письмо', key: 'smoke-rate-0' }, ip });
  assert.equal(repeated.repeat, true);
});

const editorIp = '192.0.2.12';
async function login(password, env = environment, ip = editorIp) {
  const request = await send(editorPath, { body: { action: 'login', password }, env, ip });
  assert.equal(request.status, 200, 'Editor login accepts the valid password');
  const cookie = request.headers.get('set-cookie');
  assert.match(cookie ?? '', /;\s*HttpOnly\b/i);
  assert.match(cookie, /;\s*SameSite=Strict\b/i);
  assert.match(cookie, /;\s*Secure\b/i);
  const credentials = { cookie: cookie.split(';')[0], env, ip };
  const editor = await json(editorPath, credentials);
  assert.equal(editor.ok, true);
  assert.equal(typeof editor.csrf, 'string');
  assert.ok(editor.csrf.length >= 16);
  return { ...credentials, csrf: editor.csrf };
}

let session;
let otherSession;
await test('editor refuses unauthenticated access and requires the owner secret', async () => {
  const editor = await send('/admin');
  for (const previous of ['/editor', '/editor/', '/admin/']) {
    for (const method of ['GET', 'HEAD']) {
      const redirect = await send(previous + '?section=reports', { method });
      assert.equal(redirect.status, 308);
      const target = new URL(redirect.headers.get('location'));
      assert.equal(target.pathname + target.search, '/admin?section=reports');
    }
  }
  const headersOnly = await send('/admin', { method: 'HEAD' });
  assert.equal(headersOnly.status, 200);
  assert.equal(await headersOnly.text(), '');
  assert.equal(editor.status, 200);
  assert.match(editor.headers.get('cache-control') ?? '', /\bno-store\b/i);
  assert.match(editor.headers.get('x-robots-tag') ?? '', /\bnoindex\b/i);
  assert.match(editor.headers.get('x-frame-options') ?? '', /^DENY$/i);
  const form = await editor.text();
  assert.match(form, /type="password"/i);
  assert.doesNotMatch(form, /autocomplete="username"/i);
  await json(editorPath, {}, 401);
  const withoutSecret = { DB: environment.DB, ASSETS: assets };
  await json(editorPath, { env: withoutSecret }, 503);
  await json(editorPath, {
    body: { action: 'login', password: 'Invalid' },
    ip: editorIp,
  }, 401);
  session = await login(initialPassword);
  otherSession = await login(initialPassword, environment, '192.0.2.13');
});

await test('program, protected uploads, editorial reply, audience deduplication and report',async()=>{
  const action=(data,status)=>json(editorPath,{...session,body:data},status);
  const original=(await json(settingsPath)).settings.program;
  const sections={...original.sections,mail:false};
  await action({action:'save_program',patch:{sections}});
  await json(chatPath,{body:{text:'test'}},403);
  await action({action:'save_program',patch:{tracks:[{title:'Проба',url:'javascript:bad'}]}},422);
  await action({action:'save_program',patch:{archive:[{title:'Запись',url:'/api/christmas-lounge.mp3'}],sections:original.sections}});
  assert.equal((await json(settingsPath)).settings.program.archive[0].title,'Запись');
  await json('/editor/media?action=begin&ext=mp3',{body:{}},401);
  await json('/editor/media?action=begin&ext=mp3',{cookie:session.cookie,body:{}},403);
  const reply={action:'reply',id:originalPost.id,author:'ЛИКАРД FM',text:'Спасибо за сообщение!',key:crypto.randomUUID()};
  await action(reply);await action(reply);
  assert.equal((await json(chatPath)).messages.filter(m=>m.editorial&&m.parent===originalPost.id).length,1);
  const e={id:crypto.randomUUID(),kind:'record',title:'Тест',visit:crypto.randomUUID(),visitor:crypto.randomUUID()};
  for(const events of [[e],[e],[{...e,id:crypto.randomUUID(),kind:'radio'}],[{...e,id:crypto.randomUUID(),kind:'record_time',seconds:30}]])assert.equal((await send('/api/audience',{body:events})).status,204);
  const today=new Date(Date.now()+10800000).toISOString().slice(0,10);
  const period={action:'report',from:today,to:today};
  await json(editorPath,{body:period},401);
  const report=await action(period);
  assert.equal(report.totals.visitors,1);assert.equal(report.totals.record,1);assert.equal(report.totals.radio,1);assert.equal(report.totals.listeners,1);
  assert.equal(report.totals.recordSeconds,30);assert.equal(report.tracks[0].title,'Тест');assert.equal(report.metrika.available,false);
  await action({...period,from:'1990-01-01'},422);
  await action({action:'set_metrika_token',token:'test-only-private-token'});
  assert.ok(!JSON.stringify(await json(settingsPath)).includes('test-only-private-token'));
  assert.ok(!JSON.stringify(await json(editorPath,session)).includes('test-only-private-token'));
  await action({action:'save_program',patch:{archive:[]}});
});

await test('editor rejects missing CSRF and invalid settings, saves and resets valid settings', async () => {
  const valid = { ...initialSettings, maxURL: 'https://max.ru/u/example', afisha: { ...initialSettings.afisha, date: '19 декабря' } };
  const missingCsrf = { ...session, csrf: undefined, body: { action: 'save_settings', settings: valid } };
  await json(editorPath, missingCsrf, 403);
  await json(editorPath, { ...session, body: { action: 'save_settings', settings: { ...valid, maxURL: 'https://max.ru.example.org/u/test' } } }, 422);
  const invalid = { ...valid, playlistEmbed: 'https://other.invalid/iframe/1' };
  const rejected = await send(editorPath, { ...session, body: { action: 'save_settings', settings: invalid } });
  assert.ok([400, 422].includes(rejected.status), 'Unexpected validation status ' + rejected.status);
  assert.equal((await json(settingsPath)).settings.afisha.date, initialSettings.afisha.date);
  await json(editorPath, { ...session, body: { action: 'save_settings', settings: valid } });
  assert.equal((await json(settingsPath)).settings.maxURL, valid.maxURL);
  assert.equal((await json(settingsPath)).settings.afisha.date, '19 декабря');
  await json(editorPath, { ...session, body: { action: 'reset_settings' } });
  assert.equal((await json(settingsPath)).settings.afisha.date, initialSettings.afisha.date);
});

await test('moderator can edit, hide and restore chat posts', async () => {
  const sendAction = (body) => json(editorPath, { ...session, body });
  const readPost = async () => (await json(chatPath)).messages.find((message) => message.id === originalPost.id);
  await sendAction({ action: 'edit_message', id: originalPost.id, name: 'Исправлено', text: 'Текст после правки' });
  assert.equal((await readPost()).edited, true);
  assert.equal((await readPost()).name, 'Исправлено');
  assert.equal((await readPost()).text, 'Текст после правки');
  await sendAction({ action: 'delete', id: originalPost.id });
  const removed = await readPost();
  assert.equal(removed.deleted, true);
  assert.equal(removed.name, '');
  assert.equal(removed.text, '');
  await sendAction({ action: 'moderate', id: originalPost.id, status: 'approved' });
  const restored = await readPost();
  assert.equal(restored.deleted, false);
  assert.equal(restored.text, 'Текст после правки');
});

await test('chat photos can be sent without text, downloaded and moderated', async () => {
  const photo = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAABgf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwClAI0Qv//Z';
  const body = { name: 'Автор фото', text: '', image: photo, key: 'smoke-photo-message' };
  const ip = '192.0.2.15';
  const created = (await json(chatPath, { body, ip })).message;
  assert.equal(created.text, '');
  assert.equal(created.image, '/api/chat-photo.php?id=' + created.id);
  const repeat = await json(chatPath, { body, ip });
  assert.equal(repeat.repeat, true);
  assert.deepEqual(repeat.message, created);

  const feed = await json(chatPath + '?limit=1');
  assert.deepEqual(feed.messages, [created]);
  assert.ok(!JSON.stringify(feed).includes(photo));
  const head = await send(created.image, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(head.headers.get('content-type'), 'image/jpeg');
  assert.equal((await head.arrayBuffer()).byteLength, 0);
  const download = await send(created.image);
  assert.equal(download.status, 200);
  assert.equal(download.headers.get('cache-control'), 'no-store');
  assert.equal(Buffer.from(await download.arrayBuffer()).toString('base64'), photo);

  await json(chatPath, { body: { ...body, image: 'data:image/jpeg;base64,' + photo, key: 'invalid-photo-prefix' }, ip }, 422);
  await json(chatPath, { body: { ...body, image: btoa('invalid'), key: 'invalid-photo-content' }, ip }, 422);
  await json(chatPath, { body: { ...body, image: 'A'.repeat(880_000), key: 'invalid-photo-size' }, ip }, 413);
  await json(editorPath, { ...session, body: { action: 'delete', id: created.id } });
  assert.equal((await json(chatPath + '?limit=1')).messages[0].image, undefined);
  await json(created.image, {}, 404);
  await json(editorPath, { ...session, body: { action: 'moderate', id: created.id, status: 'approved' } });
  assert.equal((await send(created.image)).status, 200);
});

await test('song survey stores one vote per submission and groups titles for the editor', async () => {
  const vote={title:'  Новогодние  игрушки ',key:crypto.randomUUID()};
  const path='/api/song-survey';
  await json(path,{body:vote});
  await json(path,{body:vote});
  await json(path,{body:{key:crypto.randomUUID(),title:'НОВОГОДНИЕ ИГРУШКИ'}});
  await json(path,{body:{...vote,title:'  '}},400);
  const body={action:'survey_results'};
  await json(editorPath,{body},401);
  const {tracks}=await json(editorPath,{...session,body});
  assert.equal(tracks.length,1);
  assert.equal(tracks[0].votes,2);
  assert.equal(tracks[0].title.toLowerCase(),'новогодние игрушки');
});

await test('password change revokes other sessions and allows login without the initial secret', async () => {
  await json(editorPath, {
    ...session,
    body: {
      action: 'change_password',
      currentPassword: initialPassword,
      newPassword,
      confirmPassword: newPassword,
    },
  });
  await json(editorPath, otherSession, 401);
  await json(editorPath, {
    body: { action: 'login', password: initialPassword },
    ip: editorIp,
  }, 401);
  const replacement = await login(newPassword, { DB: environment.DB, ASSETS: assets });
  await json(editorPath, { ...replacement, body: { action: 'logout' } });
  await json(editorPath, replacement, 401);
});

await test('editor rate limits repeated login attempts', async () => {
  const ip = '192.0.2.14';
  for (let index = 0; index < 6; index++) {
    await json(editorPath, { body: { action: 'login', password: 'Invalid' }, ip }, 401);
  }
  await json(editorPath, { body: { action: 'login', password: 'Invalid' }, ip }, 429);
});

sqlite.close();
