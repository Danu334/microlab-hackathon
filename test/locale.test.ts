import { describe, test, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { pickLocale, locales } from '@/lib/i18n/config';
import { proxy } from '@/proxy';

describe('pickLocale', () => {
  test('cookie wins over Accept-Language', () => {
    expect(pickLocale({ cookie: 'ru', acceptLanguage: 'en-US,en;q=0.9' })).toBe('ru');
  });
  test('uses the best supported Accept-Language entry by q', () => {
    expect(pickLocale({ acceptLanguage: 'de;q=1, en-GB;q=0.8, ru;q=0.9' })).toBe('ru');
    expect(pickLocale({ acceptLanguage: 'en-US,en;q=0.9' })).toBe('en');
  });
  test('falls back to Romanian', () => {
    expect(pickLocale({ acceptLanguage: 'de,fr' })).toBe('ro');
    expect(pickLocale({})).toBe('ro');
    expect(pickLocale({ cookie: 'xx' })).toBe('ro');
  });
});

describe('proxy', () => {
  const run = (path: string, headers: Record<string, string> = {}) =>
    proxy(new NextRequest(new URL(path, 'http://site.test'), { headers }));

  test('redirects / to the preferred locale, keeping the query', () => {
    const res = run('/?ref=fb', { 'accept-language': 'en' });
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('http://site.test/en?ref=fb');
  });

  test('legacy ?lang= links land on that locale', () => {
    expect(run('/?lang=ru').headers.get('location')).toBe('http://site.test/ru');
  });

  test('passes through paths that already have a locale', () => {
    for (const l of locales) expect(run(`/${l}`).headers.get('location')).toBeNull();
  });
});
