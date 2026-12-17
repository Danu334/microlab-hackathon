import { randomInt } from 'node:crypto';
import type { Db } from '@/lib/db';
import type { Registration } from './validate';

const TOKEN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I, O, 0, 1
const LOCK_KEY = 727001; // advisory lock serializing registrations

export type RegisterResult = { ok: true; token: string } | { ok: false; error: 'duplicate' | 'full' };
export interface Seats { capacity: number; taken: number; left: number }
export interface Store {
  migrate(): Promise<void>;
  register(row: Registration): Promise<RegisterResult>;
  seats(): Promise<Seats>;
}

const newToken = () => Array.from({ length: 6 }, () => TOKEN_ALPHABET[randomInt(TOKEN_ALPHABET.length)]).join('');

export function createStore(db: Db, capacity: number): Store {
  return {
    async migrate() {
      await db.query(`create table if not exists registrations (
        id          serial primary key,
        token       text not null unique,
        full_name   text not null,
        email       text not null unique,
        faculty     text not null,
        study_group text not null,
        year        text not null,
        github      text not null default '',
        lang        text not null,
        consent     boolean not null,
        created_at  timestamptz not null default now()
      )`);
    },

    register(row) {
      return db.tx(async q => {
        // Holding the lock for the transaction makes check-then-insert atomic across instances.
        await q.query('select pg_advisory_xact_lock($1)', [LOCK_KEY]);
        if ((await q.query('select 1 from registrations where email = $1', [row.email])).length)
          return { ok: false, error: 'duplicate' } as const;
        const [{ n }] = await q.query<{ n: number }>('select count(*)::int as n from registrations');
        if (n >= capacity) return { ok: false, error: 'full' } as const;

        let token = newToken();
        while ((await q.query('select 1 from registrations where token = $1', [token])).length) token = newToken();
        await q.query(
          `insert into registrations (token, full_name, email, faculty, study_group, year, github, lang, consent)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [token, row.fullName, row.email, row.faculty, row.group, row.year, row.github, row.lang, row.consent]);
        return { ok: true, token } as const;
      });
    },

    async seats() {
      const [{ n }] = await db.query<{ n: number }>('select count(*)::int as n from registrations');
      return { capacity, taken: n, left: Math.max(0, capacity - n) };
    },
  };
}
