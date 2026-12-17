import { test, expect } from 'vitest';
import { dictionaries } from '@/lib/i18n/dictionaries';
import { locales } from '@/lib/i18n/config';
import { STRINGS } from '@/legacy/public/i18n.js';

test('every locale has exactly the same keys', () => {
  const ro = Object.keys(dictionaries.ro).sort();
  for (const l of locales) expect(Object.keys(dictionaries[l]).sort()).toEqual(ro);
});

// Copy was rewritten after the professor meeting (2026-12-16); only legacy keys must survive (new ones are fine).
test('no key was lost in the port from the legacy i18n.js', () => {
  for (const l of locales) for (const k of Object.keys(STRINGS[l])) expect(dictionaries[l], k).toHaveProperty([k]);
});
