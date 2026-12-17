import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { join, normalize, extname, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC = resolve(dirname(fileURLToPath(import.meta.url)), '../public');
const MAX_BODY = 8 * 1024;
const LANGS = ['ro', 'en', 'ru'];
const TOKEN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I, O, 0, 1
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function validate(body) {
  const row = {
    fullName: str(body.fullName, 100),
    email: str(body.email, 120).toLowerCase(),
    faculty: str(body.faculty, 60),
    group: str(body.group, 30),
    year: str(body.year, 10),
    github: str(body.github, 60),
    lang: str(body.lang, 2),
    consent: body.consent === true,
  };
  const fields = [];
  if (row.fullName.length < 2) fields.push('fullName');
  if (!EMAIL_RE.test(row.email)) fields.push('email');
  if (!row.faculty) fields.push('faculty');
  if (!row.group) fields.push('group');
  if (!row.year) fields.push('year');
  if (!LANGS.includes(row.lang)) fields.push('lang');
  if (!row.consent) fields.push('consent');
  return { row, fields };
}

function newToken(taken) {
  for (;;) {
    let t = '';
    for (let i = 0; i < 6; i++) t += TOKEN_ALPHABET[randomInt(TOKEN_ALPHABET.length)];
    if (!taken.has(t)) return t;
  }
}

export function createServer({ dataFile, capacity = 50 }) {
  // Serialize writes so concurrent registrations cannot overwrite each other.
  let queue = Promise.resolve();
  const locked = fn => (queue = queue.then(fn, fn));

  const load = async () => (existsSync(dataFile) ? JSON.parse(await readFile(dataFile, 'utf8')) : []);
  const save = async rows => {
    await mkdir(dirname(dataFile), { recursive: true });
    await writeFile(dataFile, JSON.stringify(rows, null, 2));
  };

  const send = (res, status, obj) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(obj));
  };

  const readBody = req => new Promise((ok, fail) => {
    let size = 0; const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > MAX_BODY) { fail(Object.assign(new Error('too large'), { status: 413 })); req.resume(); return; }
      chunks.push(c);
    });
    req.on('end', () => ok(Buffer.concat(chunks).toString('utf8')));
    req.on('error', fail);
  });

  async function register(req, res) {
    let body;
    try { body = JSON.parse(await readBody(req)); }
    catch (e) { return send(res, e.status || 400, { error: e.status ? 'too_large' : 'bad_json' }); }
    if (!body || typeof body !== 'object') return send(res, 400, { error: 'bad_json' });

    const { row, fields } = validate(body);
    if (fields.length) return send(res, 400, { error: 'invalid', fields });

    const result = await locked(async () => {
      const rows = await load();
      if (rows.some(r => r.email === row.email)) return [409, { error: 'duplicate' }];
      if (rows.length >= capacity) return [409, { error: 'full' }];
      const token = newToken(new Set(rows.map(r => r.token)));
      rows.push({ ...row, token, createdAt: new Date().toISOString() });
      await save(rows);
      return [201, { token }];
    });
    send(res, ...result);
  }

  async function serveStatic(req, res) {
    let path;
    try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); }
    catch { res.writeHead(400); return res.end(); }
    if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join(PUBLIC, path));
    if (!file.startsWith(PUBLIC + '/')) { res.writeHead(403); return res.end(); }
    try {
      const data = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
      res.end(data);
    } catch { res.writeHead(404); res.end('Not found'); }
  }

  return http.createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, 'http://x');
      if (pathname === '/api/register' && req.method === 'POST') return await register(req, res);
      if (pathname === '/api/seats' && req.method === 'GET') {
        const taken = (await load()).length;
        return send(res, 200, { capacity, taken, left: Math.max(0, capacity - taken) });
      }
      if (pathname.startsWith('/api/')) return send(res, 404, { error: 'not_found' });
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
      return await serveStatic(req, res);
    } catch (e) {
      console.error(e);
      if (!res.headersSent) send(res, 500, { error: 'server' });
    }
  });
}
