import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from '../server/app.js';

let base, dataFile, server;

async function start(opts = {}) {
  dataFile = join(mkdtempSync(join(tmpdir(), 'hk-')), 'regs.json');
  server = createServer({ dataFile, capacity: 3, ...opts });
  await new Promise(r => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
}
const stop = () => new Promise(r => server.close(r));

const valid = (o = {}) => ({
  fullName: 'Ion Popescu', email: 'ion@student.utm.md', faculty: 'FCIM',
  group: 'TI-231', year: '2', lang: 'ro', consent: true, ...o,
});
const post = (body) => fetch(`${base}/api/register`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
});

beforeEach(async () => { if (server) await stop(); await start(); });
after(() => stop());

test('registers a valid student and returns a personal token', async () => {
  const res = await post(valid());
  assert.equal(res.status, 201);
  const json = await res.json();
  assert.match(json.token, /^[A-HJ-NP-Z2-9]{6}$/);
  const saved = JSON.parse(readFileSync(dataFile, 'utf8'));
  assert.equal(saved.length, 1);
  assert.equal(saved[0].email, 'ion@student.utm.md');
  assert.equal(saved[0].token, json.token);
  assert.ok(saved[0].createdAt);
});

test('tokens are unique across registrations', async () => {
  const a = await (await post(valid({ email: 'a@x.md' }))).json();
  const b = await (await post(valid({ email: 'b@x.md' }))).json();
  assert.notEqual(a.token, b.token);
});

test('rejects missing or invalid fields with 400 and field list', async () => {
  const res = await post(valid({ fullName: '', email: 'not-an-email', consent: false }));
  assert.equal(res.status, 400);
  const json = await res.json();
  assert.deepEqual(json.fields.sort(), ['consent', 'email', 'fullName']);
});

test('rejects unknown language', async () => {
  const res = await post(valid({ lang: 'de' }));
  assert.equal(res.status, 400);
});

test('rejects a duplicate email (case-insensitive) with 409', async () => {
  await post(valid());
  const res = await post(valid({ email: 'ION@student.utm.md' }));
  assert.equal(res.status, 409);
});

test('stops at capacity with 409 full', async () => {
  for (const e of ['a@x.md', 'b@x.md', 'c@x.md']) assert.equal((await post(valid({ email: e }))).status, 201);
  const res = await post(valid({ email: 'd@x.md' }));
  assert.equal(res.status, 409);
  assert.equal((await res.json()).error, 'full');
});

test('reports seats left', async () => {
  await post(valid());
  const json = await (await fetch(`${base}/api/seats`)).json();
  assert.deepEqual(json, { capacity: 3, taken: 1, left: 2 });
});

test('rejects malformed JSON and oversized bodies', async () => {
  const bad = await fetch(`${base}/api/register`, { method: 'POST', body: '{nope' });
  assert.equal(bad.status, 400);
  const big = await post(valid({ fullName: 'x'.repeat(20000) }));
  assert.equal(big.status, 413);
});

test('trims input and does not store unknown fields', async () => {
  await post(valid({ fullName: '  Ana  ', isAdmin: true }));
  const [row] = JSON.parse(readFileSync(dataFile, 'utf8'));
  assert.equal(row.fullName, 'Ana');
  assert.equal(row.isAdmin, undefined);
});

test('serves the static page', async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
});

test('blocks path traversal', async () => {
  const res = await fetch(`${base}/..%2fpackage.json`);
  assert.notEqual(res.status, 200);
});
