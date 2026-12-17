import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from '../server/app.js';
import { STRINGS } from '../public/i18n.js';

let base, server;
before(async () => {
  server = createServer({ dataFile: join(mkdtempSync(join(tmpdir(), 'hk-')), 'r.json'), capacity: 3 });
  await new Promise(r => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise(r => server.close(r)));

test('serves vendored three.js, addons, lenis and the scene module as JS', async () => {
  for (const p of ['/vendor/three.module.min.js', '/vendor/addons/RoomEnvironment.js',
    '/vendor/addons/RoundedBoxGeometry.js', '/vendor/lenis.js', '/scene.js']) {
    const res = await fetch(base + p);
    assert.equal(res.status, 200, p);
    assert.match(res.headers.get('content-type'), /javascript/, p);
  }
});

test('page has the 3D stage, the board section and loads the scene', async () => {
  const html = await (await fetch(base + '/')).text();
  assert.match(html, /id="stage3d"/);
  assert.match(html, /id="board"/);
  assert.match(html, /src="scene\.js"/);
});

test('board section strings exist in every language', () => {
  const keys = ['board.kicker', 'board.h', 'board.p', 'board.l1', 'board.l2', 'board.l3', 'board.l4', 'board.l5'];
  for (const lang of ['ro', 'en', 'ru']) for (const k of keys) assert.ok(STRINGS[lang][k], `${lang}:${k}`);
});

test('program section comes before about, in the page and in the nav', async () => {
  const html = await (await fetch(base + '/')).text();
  assert.ok(html.indexOf('id="program"') < html.indexOf('id="about"'), 'sections');
  assert.ok(html.indexOf('href="#program"') < html.indexOf('href="#about"'), 'nav');
});
