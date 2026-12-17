export const locales = ['ro', 'en', 'ru'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'ro';
export const LOCALE_COOKIE = 'lang';

export const isLocale = (v: unknown): v is Locale => locales.includes(v as Locale);

/** Cookie (explicit choice) > Accept-Language (by q) > Romanian. */
export function pickLocale({ cookie, acceptLanguage }: { cookie?: string; acceptLanguage?: string | null }): Locale {
  if (isLocale(cookie)) return cookie;
  const ranked = (acceptLanguage ?? '')
    .split(',')
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map(p => p.trim()).find(p => p.startsWith('q='));
      return { lang: tag.toLowerCase().split('-')[0], q: q ? Number(q.slice(2)) || 0 : 1, i };
    })
    .filter(e => e.lang && e.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  return ranked.find(e => isLocale(e.lang))?.lang as Locale | undefined ?? defaultLocale;
}
