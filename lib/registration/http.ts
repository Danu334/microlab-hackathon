import type { Store } from './store';
import { validate } from './validate';

const MAX_BODY = 8 * 1024;
const json = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

async function readLimited(req: Request): Promise<string | null> {
  const declared = Number(req.headers.get('content-length'));
  if (declared > MAX_BODY) return null;
  if (!req.body) return '';
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export async function handleRegister(req: Request, store: Store): Promise<Response> {
  const text = await readLimited(req);
  if (text === null) return json(413, { error: 'too_large' });
  let body: unknown;
  try { body = JSON.parse(text); } catch { return json(400, { error: 'bad_json' }); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json(400, { error: 'bad_json' });

  const { row, fields } = validate(body as Record<string, unknown>);
  if (fields.length) return json(400, { error: 'invalid', fields });

  const result = await store.register(row);
  return result.ok ? json(201, { token: result.token }) : json(409, { error: result.error });
}

export async function handleSeats(store: Store): Promise<Response> {
  return json(200, await store.seats());
}
