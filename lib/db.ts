/** Minimal SQL surface the store needs; implemented by Neon (prod) and PGlite (local/tests). */
export interface Sql {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
}
export interface Db extends Sql {
  tx<T>(fn: (q: Sql) => Promise<T>): Promise<T>;
}
