import { locales, type Locale } from '@/lib/i18n/config';

export const FIELDS = ['fullName', 'email', 'faculty', 'group', 'year', 'github', 'lang', 'consent'] as const;
export type Field = (typeof FIELDS)[number];

export interface Registration {
  fullName: string;
  email: string;
  faculty: string;
  group: string;
  year: string;
  github: string;
  lang: Locale;
  consent: true;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function validate(body: Record<string, unknown>): { row: Registration; fields: Field[] } {
  const row = {
    fullName: str(body.fullName, 100),
    email: str(body.email, 120).toLowerCase(),
    faculty: str(body.faculty, 60),
    group: str(body.group, 30),
    year: str(body.year, 10),
    github: str(body.github, 60),
    lang: str(body.lang, 2) as Locale,
    consent: body.consent === true,
  };
  const fields: Field[] = [];
  if (row.fullName.length < 2) fields.push('fullName');
  if (!EMAIL_RE.test(row.email)) fields.push('email');
  if (!row.faculty) fields.push('faculty');
  if (!row.group) fields.push('group');
  if (!row.year) fields.push('year');
  if (!locales.includes(row.lang)) fields.push('lang');
  if (!row.consent) fields.push('consent');
  return { row: row as Registration, fields };
}
