import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('page keeps the 3D stage and the board section', () => {
  const page = src('app/[locale]/page.tsx');
  expect(page).toMatch(/id="board"/);
  expect(src('components/Scene3D.tsx')).toMatch(/id="stage3d"/);
});

test('program comes before about, in the page and in the nav', () => {
  const page = src('app/[locale]/page.tsx');
  expect(page.indexOf('id="program"')).toBeLessThan(page.indexOf('id="about"'));
  const nav = src('components/Header.tsx');
  expect(nav.indexOf('#program')).toBeLessThan(nav.indexOf('#about'));
});

test('how-it-works section sits between about and mentors, text in every locale', async () => {
  const page = src('app/[locale]/page.tsx');
  const how = page.indexOf('id="how"');
  expect(how).toBeGreaterThan(page.indexOf('id="about"'));
  expect(how).toBeLessThan(page.indexOf('id="mentors"'));
  const { dictionaries } = await import('@/lib/i18n/dictionaries');
  const keys = ['how.h', 'how.p', 'how.ex.h', 'how.ex1', 'how.ex2', 'how.ex3', 'how.rule.h', 'how.rule1', 'how.rule2'];
  for (const d of Object.values(dictionaries)) for (const k of keys) expect(d[k], k).toBeTruthy();
});

test('cap is 25 participants: server default and page text', async () => {
  expect(src('lib/registration/server-store.ts')).toMatch(/CAPACITY \|\| 25\)/);
  const { dictionaries } = await import('@/lib/i18n/dictionaries');
  for (const d of Object.values(dictionaries)) {
    expect(d['about.who.p']).toMatch(/25/);
    expect(d['prog.s3d']).toMatch(/25/);
    expect(JSON.stringify(d)).not.toMatch(/\b50\b/);
  }
});
