import type { PGlite } from '@electric-sql/pglite';
import type { Db, Sql } from './db';

type Queryable = Pick<PGlite, 'query'>;
const wrap = (q: Queryable): Sql => ({
  query: async <T,>(text: string, params?: unknown[]) => (await q.query<T>(text, params)).rows,
});

export function pgliteDb(pg: PGlite): Db {
  return { ...wrap(pg), tx: fn => pg.transaction(t => fn(wrap(t))) };
}
