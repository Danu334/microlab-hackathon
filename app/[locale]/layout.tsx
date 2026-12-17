import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { locales, isLocale } from '@/lib/i18n/config';
import { dictionaries } from '@/lib/i18n/dictionaries';
import '../globals.css';

export function generateStaticParams() {
  return locales.map(locale => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = dictionaries[locale];
  return {
    title: d['meta.title'],
    description: d['meta.desc'],
    icons: { icon: { url: '/assets/favicon.svg', type: 'image/svg+xml' } },
    alternates: { languages: Object.fromEntries(locales.map(l => [l, `/${l}`])) },
  };
}

export const viewport: Viewport = { themeColor: '#141414' };

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <body>{children}</body>
    </html>
  );
}
