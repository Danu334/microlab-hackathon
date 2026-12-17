import { NextResponse, type NextRequest } from 'next/server';
import { isLocale, pickLocale, LOCALE_COOKIE } from '@/lib/i18n/config';

/** Send locale-less page URLs to /ro, /en or /ru. */
export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  if (isLocale(pathname.split('/')[1])) return NextResponse.next();

  const legacy = searchParams.get('lang'); // old ?lang=xx links
  const locale = isLocale(legacy)
    ? legacy
    : pickLocale({ cookie: req.cookies.get(LOCALE_COOKIE)?.value, acceptLanguage: req.headers.get('accept-language') });

  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  url.searchParams.delete('lang');
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API, Next internals and any file with an extension (assets, favicon, vendor files).
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
