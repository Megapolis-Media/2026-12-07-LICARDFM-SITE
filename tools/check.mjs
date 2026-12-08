import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const project = new URL('../', import.meta.url);
const file = path => new URL(path, project);
const read = path => readFile(file(path), 'utf8');
for (const path of ['public/app.js', 'public/editor/editor.js', 'worker/index.js', 'worker/admin.js']) {
  const check = spawnSync(process.execPath, ['--check', fileURLToPath(file(path))], { encoding: 'utf8' });
  assert.equal(check.status, 0, check.stderr);
}

const assetFiles = new Set([
  'main.jpg', 'plate.jpg', 'announce.jpg', 'part.jpg', 'pred.jpg', 'play.jpg',
  'memo_c.jpg', 'memo.jpg', 'mail.jpg', 'curtain.jpg', 'title.webp', 'hand.webp',
  'lukoil_badge.svg', 'likard_word_gold.svg', 'three.module.js',
  'fonts/fonts.css', 'fonts/jost-cyrillic.woff2', 'content.json',
  'memory/back.jpg', 'memory/seal_logo_front.jpg',
]);
for (const clip of ['v01', 'c_b_loop', 'c_turn_rev', 'c_a_loop', 'c_turn_fast', 'nut_gesture', 'king_ticket', 'marie_play']) {
  for (const ext of ['mp4', 'webm']) assetFiles.add(clip + '.' + ext);
}
for (const flight of ['fl12', 'fl23', 'fl34', 'fl45', 'fl56', 'fl67', 'fl78', 'lid7']) {
  for (const quality of [720, 1080]) assetFiles.add(flight + '_' + quality + '.mp4');
  const data = JSON.parse(await read('public/assets/' + flight + '.meta.json'));
  assert.ok(data.N > 0 && data.cum.length === data.N, flight + ' needs one distance per frame');
  assert.ok(data.cum.every((value, i, all) => i === 0 || value >= all[i - 1]), flight + ' distance must be monotonic');
}
await Promise.all([...assetFiles].map(name => access(file('public/assets/' + name))));
const hosting = JSON.parse(await read('.openai/hosting.json'));
assert.ok(hosting.project_id && hosting.d1 === 'DB' && !hosting.static, 'Site uses Worker with D1');
console.log('OK: syntax, route footage, timing data and hosting manifest.');
