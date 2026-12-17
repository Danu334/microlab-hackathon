import { describe, test, expect, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { pgliteDb } from '@/lib/db-pglite';
import { createStore, type Store } from '@/lib/registration/store';
import { handleRegister, handleSeats } from '@/lib/registration/http';

let pg: PGlite;
let store: Store;

beforeEach(async () => {
  pg = new PGlite();
  store = createStore(pgliteDb(pg), 3);
  await store.migrate();
});

const valid = (o: Record<string, unknown> = {}) => ({
  fullName: 'Ion Popescu', email: 'ion@student.utm.md', faculty: 'FCIM',
  group: 'TI-231', year: '2', lang: 'ro', consent: true, ...o,
});
const req = (body: unknown, raw?: string) =>
  new Request('http://x/api/register', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: raw ?? JSON.stringify(body),
  });
const post = (body: unknown) => handleRegister(req(body), store);
const rows = async () => (await pg.query<Record<string, unknown>>('select * from registrations order by created_at')).rows;

describe('POST /api/register', () => {
  test('registers a valid student and returns a personal token', async () => {
    const res = await post(valid());
    expect(res.status).toBe(201);
    const { token } = await res.json();
    expect(token).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    const saved = await rows();
    expect(saved).toHaveLength(1);
    expect(saved[0].email).toBe('ion@student.utm.md');
    expect(saved[0].token).toBe(token);
    expect(saved[0].created_at).toBeTruthy();
  });

  test('tokens are unique across registrations', async () => {
    const a = await (await post(valid({ email: 'a@x.md' }))).json();
    const b = await (await post(valid({ email: 'b@x.md' }))).json();
    expect(a.token).not.toBe(b.token);
  });

  test('rejects missing or invalid fields with 400 and field list', async () => {
    const res = await post(valid({ fullName: '', email: 'not-an-email', consent: false }));
    expect(res.status).toBe(400);
    expect((await res.json()).fields.sort()).toEqual(['consent', 'email', 'fullName']);
  });

  test('rejects unknown language', async () => {
    expect((await post(valid({ lang: 'de' }))).status).toBe(400);
  });

  test('rejects a duplicate email (case-insensitive) with 409', async () => {
    await post(valid());
    const res = await post(valid({ email: 'ION@student.utm.md' }));
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('duplicate');
  });

  test('stops at capacity with 409 full', async () => {
    for (const e of ['a@x.md', 'b@x.md', 'c@x.md']) expect((await post(valid({ email: e }))).status).toBe(201);
    const res = await post(valid({ email: 'd@x.md' }));
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('full');
  });

  test('a duplicate is reported as duplicate even when full', async () => {
    for (const e of ['a@x.md', 'b@x.md', 'c@x.md']) await post(valid({ email: e }));
    expect((await (await post(valid({ email: 'a@x.md' }))).json()).error).toBe('duplicate');
  });

  test('concurrent registrations never exceed capacity', async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) => post(valid({ email: `p${i}@x.md` }))));
    expect(results.filter(r => r.status === 201)).toHaveLength(3);
    expect(results.filter(r => r.status === 409)).toHaveLength(7);
    expect(await rows()).toHaveLength(3);
  });

  test('rejects malformed JSON and oversized bodies', async () => {
    const bad = await handleRegister(req(null, '{nope'), store);
    expect(bad.status).toBe(400);
    expect((await handleRegister(req(null, 'null'), store)).status).toBe(400);
    const big = await post(valid({ fullName: 'x'.repeat(20000) }));
    expect(big.status).toBe(413);
  });

  test('trims input and does not store unknown fields', async () => {
    await post(valid({ fullName: '  Ana  ', isAdmin: true }));
    const [row] = await rows();
    expect(row.full_name).toBe('Ana');
    expect(row).not.toHaveProperty('is_admin');
    expect(row).not.toHaveProperty('isAdmin');
  });

  test('migrate is idempotent', async () => {
    await store.migrate();
    expect((await post(valid())).status).toBe(201);
  });
});

describe('GET /api/seats', () => {
  test('reports seats left', async () => {
    await post(valid());
    const res = await handleSeats(store);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toMatch(/no-store/);
    expect(await res.json()).toEqual({ capacity: 3, taken: 1, left: 2 });
  });
});
