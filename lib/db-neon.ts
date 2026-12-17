import { Pool } from '@neondatabase/serverless';
import type { Db, Sql } from './db';

export function neonDb(connectionString: string): Db {
  const pool = new Pool({ connectionString });
  return {
    query: async <T,>(text: string, params?: unknown[]) => (await pool.query(text, params)).rows as T[],
    async tx(fn) {
      const client = await pool.connect();
      const q: Sql = { query: async <T,>(text: string, params?: unknown[]) => (await client.query(text, params)).rows as T[] };
      try {
        await client.query('BEGIN');
        const out = await fn(q);
        await client.query('COMMIT');
        return out;
      } catch (e) {
        await client.query('ROLLBACK').catch(() => {});
        throw e;
      } finally {
        client.release();
      }
    },
  };
}
