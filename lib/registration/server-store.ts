import 'server-only';
import type { Db } from '@/lib/db';
import { createStore, type Store } from './store';

let ready: Promise<Store> | undefined;

/** One store per server instance: Neon when DATABASE_URL is set, else PGlite on disk (local dev). */
export function getStore(): Promise<Store> {
  ready ??= (async () => {
    const capacity = Number(process.env.CAPACITY || 25);
    let db: Db;
    if (process.env.DATABASE_URL) {
      const { neonDb } = await import('@/lib/db-neon');
      db = neonDb(process.env.DATABASE_URL);
    } else {
      if (process.env.VERCEL) throw new Error('DATABASE_URL is not set');
      const { PGlite } = await import('@electric-sql/pglite');
      const { pgliteDb } = await import('@/lib/db-pglite');
      db = pgliteDb(new PGlite(process.env.PGLITE_DIR || 'data/pglite'));
    }
    const store = createStore(db, capacity);
    await store.migrate();
    return store;
  })().catch(e => { ready = undefined; throw e; });
  return ready;
}
