'use client';

import { rememberScroll } from '@/lib/scroll-restore';
import { locales, LOCALE_COOKIE, type Locale } from '@/lib/i18n/config';

type Props = { locale: Locale; labels: { program: string; about: string; mentors: string; faq: string; register: string; menu: string; lang: string } };

export default function Header({ locale, labels }: Props) {
  return (
    <header className="top">
      <div className="wrap bar">
        <a className="brand" href="#top" aria-label="micro lab"><img src="/assets/logo.svg" alt="micro lab" width={150} height={28} /></a>
        <nav id="nav" aria-label={labels.menu}>
          <a href="#program">{labels.program}</a>
          <a href="#about">{labels.about}</a>
          <a href="#mentors">{labels.mentors}</a>
          <a href="#faq">{labels.faq}</a>
        </nav>
        <div className="tools">
          <div className="langs" role="group" aria-label={labels.lang}>
            {locales.map(l => (
              <a
                key={l}
                href={`/${l}`}
                aria-current={l === locale ? 'true' : undefined}
                onClick={e => {
                  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000`;
                  // full navigation keeps the hash; every effect (scene, reveals) re-inits on the new locale
                  e.preventDefault();
                  rememberScroll();
                  window.location.assign(`/${l}${location.hash}`);
                }}
              >{l.toUpperCase()}</a>
            ))}
          </div>
          <a className="btn btn-sm" href="#register">{labels.register}</a>
        </div>
      </div>
    </header>
  );
}
