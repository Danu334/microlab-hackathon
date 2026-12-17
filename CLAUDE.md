# Micro Lab IoT Hackathon (Tekwill × UTM)

@docs/STATUS.md

- Stack: Next.js 16 App Router + TypeScript, deployed on Vercel. Pages under `app/[locale]` (ro/en/ru); `proxy.ts` redirects `/` by cookie `lang` > Accept-Language > ro. Strings in `lib/i18n/dictionaries.ts`.
- Global CSS `app/globals.css`. 3D scene `lib/scene/` + reveals `lib/reveal.ts` are imperative DOM code mounted by client components (`components/Scene3D.tsx`, `Reveal.tsx`); keep ids/classes stable.
- API: `app/api/register` + `app/api/seats` → `lib/registration/` (store behind a tiny `Db` interface). Prod: Neon Postgres via `DATABASE_URL`; local dev: PGlite in `data/pglite` (gitignored, personal data). `CAPACITY` env (default 25).
- Run: `npm run dev`. Test: `npm test` (vitest; store tests run on in-memory PGlite). Types: `npm run lint`. Build: `npm run build`.
- `legacy/` = old static site, kept as reference until the port is signed off (i18n test compares against it).
