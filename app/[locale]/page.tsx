import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { dictionaries, t as translate } from '@/lib/i18n/dictionaries';
import { CONFIG } from '@/lib/config';
import Header from '@/components/Header';
import Scene3D from '@/components/Scene3D';
import Reveal from '@/components/Reveal';
import RegisterForm from '@/components/RegisterForm';
import SeatsCounter from '@/components/SeatsCounter';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = dictionaries[locale];
  const t = (k: string, n?: string | number) => translate(dict, k, n);
  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
  <defs>
    <symbol id="hex" viewBox="0 0 48 48"><path d="M24 3l18 10.5v21L24 45 6 34.5v-21z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></symbol>
  </defs>
</svg>
      <a className="skip" href="#main">{t('nav.about')}</a>
      <Header locale={locale} labels={{ program: t('nav.program'), about: t('nav.about'), mentors: t('nav.mentors'), faq: t('nav.faq'), register: t('nav.register'), menu: t('nav.menu'), lang: t('lang.label') }} />

<main id="main">
<Scene3D />
<section className="hero" id="top">
  <svg className="traces" viewBox="0 0 1200 600" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
    <g fill="none" stroke="#2c2c2c" strokeWidth="1.5">
      <path d="M1200 90H980l-40 40H760"/><path d="M1200 190H1040l-60 60H820V330"/><path d="M1200 420H900l-50-50H700"/><path d="M1200 520H1010l-40 40H640"/><path d="M880 0v60l40 40h120"/>
    </g>
    <g fill="none" stroke="#E8473F" strokeWidth="1.5" opacity=".75"><path d="M1200 300H1090l-50 50H930"/><path d="M1130 0v110l-40 40"/></g>
    <g fill="#141414" stroke="#444" strokeWidth="1.5"><circle cx="760" cy="130" r="5"/><circle cx="820" cy="330" r="5"/><circle cx="700" cy="370" r="5"/><circle cx="640" cy="560" r="5"/><circle cx="1040" cy="100" r="5"/></g>
    <g fill="#141414" stroke="#E8473F" strokeWidth="1.5"><circle cx="930" cy="350" r="5"/><circle cx="1090" cy="150" r="5"/></g>
    <g fill="none" stroke="#fff" strokeWidth="1.5" opacity=".55" strokeLinecap="round" strokeLinejoin="round" transform="translate(930 190)">
      <use href="#hex" width="96" height="96" x="0" y="0"/>
      <path d="M26 40a30 30 0 0144 0M33 47a20 20 0 0130 0M40 54a10 10 0 0116 0"/><circle cx="48" cy="62" r="1.5" fill="#fff"/>
    </g>
  </svg>
  <div className="wrap hero-in">
    <p className="kicker mono">{t("hero.kicker")}</p>
    <h1>{t("hero.title")}</h1>
    <p className="lead">{t("hero.sub")}</p>
    <dl className="facts">
      <div><dt>{t("hero.date")}</dt><dd id="cfg-date">{CONFIG.date || t("hero.dateVal")}</dd></div>
      <div><dt>{t("hero.place")}</dt><dd id="cfg-place">{CONFIG.location || t("hero.placeVal")}</dd></div>
      <SeatsCounter label={t("hero.seats")} />
    </dl>
    <div className="cta">
      <a className="btn" href="#register">{t("hero.cta")}</a>
    </div>
    <p className="tags mono" aria-hidden="true">#INOVEAZĂ #CREEAZĂ #INSPIRĂ</p>
  </div>
</section>

<section id="board">
  <div className="board-in wrap">
    <div className="board-txt">
      <p className="kicker mono">{t("board.kicker")}</p>
      <h2>{t("board.h")}</h2>
      <p className="intro">{t("board.p")}</p>
      <ul className="parts">
        <li><b className="mono">ESP32-WROOM</b> <span>{t("board.l1")}</span></li>
        <li><b className="mono">Shield</b> <span>{t("board.l2")}</span></li>
        <li><b className="mono">GPIO</b> <span>{t("board.l3")}</span></li>
        <li><b className="mono">USB-C</b> <span>{t("board.l4")}</span></li>
        <li><b className="mono">BOOT/EN</b> <span>{t("board.l5")}</span></li>
      </ul>
    </div>
  </div>
</section>

<section id="program"><div className="wrap">
  <h2>{t("prog.h")}</h2>
  <ol className="timeline">
    <li><span className="dot"></span><h3>{t("prog.s1")}</h3><p>{t("prog.s1d")}</p><span className="mono small tba">{t("prog.tba")}</span></li>
    <li><span className="dot"></span><h3>{t("prog.s2")}</h3><p>{t("prog.s2d")}</p><span className="mono small tba">{t("prog.tba")}</span></li>
    <li><span className="dot"></span><h3>{t("prog.s3")}</h3><p>{t("prog.s3d")}</p><span className="mono small tba">{t("prog.tba")}</span></li>
    <li><span className="dot"></span><h3>{t("prog.s4")}</h3><p>{t("prog.s4d")}</p><span className="mono small tba">{t("prog.tba")}</span></li>
    <li><span className="dot"></span><h3>{t("prog.s5")}</h3><p>{t("prog.s5d")}</p><span className="mono small tba">{t("prog.tba")}</span></li>
  </ol>
</div></section>

<section id="about"><div className="wrap">
  <h2>{t("about.h")}</h2>
  <p className="intro">{t("about.p")}</p>
  <div className="grid3">
    <article className="card"><svg className="ico" viewBox="0 0 48 48" aria-hidden="true"><use href="#hex"/><path d="M15 21l9-7 9 7v11H15z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>
      <h3>{t("about.who.h")}</h3><p>{t("about.who.p")}</p></article>
    <article className="card"><svg className="ico" viewBox="0 0 48 48" aria-hidden="true"><use href="#hex"/><rect x="16" y="16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M20 12v4M24 12v4M28 12v4M20 32v4M24 32v4M28 32v4M12 20h4M12 24h4M12 28h4M32 20h4M32 24h4M32 28h4" stroke="currentColor" strokeWidth="1.5"/></svg>
      <h3>{t("about.get.h")}</h3>
      <ul><li>{t("about.get1")}</li><li>{t("about.get2")}</li><li>{t("about.get3")}</li></ul></article>
    <article className="card"><svg className="ico" viewBox="0 0 48 48" aria-hidden="true"><use href="#hex"/><path d="M17 31a5 5 0 010-10 7 7 0 0113-2 6 6 0 011 12z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>
      <h3>MQTT · ESP32 · Wokwi</h3><p className="mono small">esp32/&lt;topic&gt;/temp → broker</p></article>
  </div>
</div></section>

<section id="how"><div className="wrap">
  <h2>{t("how.h")}</h2>
  <p className="intro">{t("how.p")}</p>
  <ul className="tiers mono" aria-label="XP">
    <li><b>EASY</b><span>+XP</span></li>
    <li><b>MEDIUM</b><span>++XP</span></li>
    <li><b>HARD</b><span>+++XP</span></li>
  </ul>
  <div className="grid2">
    <article className="card"><h3>{t("how.ex.h")}</h3>
      <ul><li>{t("how.ex1")}</li><li>{t("how.ex2")}</li><li>{t("how.ex3")}</li></ul></article>
    <article className="card"><h3>{t("how.rule.h")}</h3>
      <ul><li>{t("how.rule1")}</li><li>{t("how.rule2")}</li></ul></article>
  </div>
</div></section>

<section id="mentors"><div className="wrap">
  <h2>{t("men.h")}</h2>
  <div className="grid2">
    {/* Edit mentor name/initials here */}
    <article className="card mentor"><div className="avatar mono" aria-hidden="true">M1</div><div><h3>{t("men.name", 1)}</h3><p>{t("men.role")}</p></div></article>
    <article className="card mentor"><div className="avatar mono" aria-hidden="true">M2</div><div><h3>{t("men.name", 2)}</h3><p>{t("men.role")}</p></div></article>
  </div>
</div></section>

<section id="faq"><div className="wrap narrow">
  <h2>{t("faq.h")}</h2>
  <details><summary>{t("faq.q1")}</summary><p>{t("faq.a1")}</p></details>
  <details><summary>{t("faq.q2")}</summary><p>{t("faq.a2")}</p></details>
  <details><summary>{t("faq.q3")}</summary><p>{t("faq.a3")}</p></details>
  <details><summary>{t("faq.q4")}</summary><p>{t("faq.a4")}</p></details>
  <details><summary>{t("faq.q5")}</summary><p>{t("faq.a5")}</p></details>
</div></section>

<section id="register"><div className="wrap narrow">
  <h2>{t("reg.h")}</h2>
  <RegisterForm locale={locale} dict={dict} />
</div></section>
</main>
<footer><div className="wrap foot">
  <img src="/assets/favicon.svg" alt="" width="20" height="20" />
  <span>{t("foot.p")}</span>
  <span className="mono tags2">#INOVEAZĂ #CREEAZĂ #INSPIRĂ</span>
  <span className="mono">2027</span>
</div></footer>
      <Reveal />
    </>
  );
}
