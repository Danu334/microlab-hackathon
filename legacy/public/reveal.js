// Scroll reveals for the sections that scene.js does not animate.
// Headings are "typed" live (plain typewriter + red cursor); blocks fly down into place
// one after another. Triggered once per element. Off for reduced motion.
// Language switches (app.js rewrites textContent) are respected: typing stops
// if the text changes under it, and untyped headings read the new text later.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

// Only sections without a 3D object (board/ESP32, program/pins, about/cubes are left alone).
const TYPE = '#mentors h2, #faq h2, #register h2';
const FLY = [
  '#board .intro', '#board .parts li',
  '#about > .wrap > .intro',
  '#mentors .card',
  '#faq details',
  '#reg-box > .intro', '#form > *',
  'footer .foot > *',
].join(', ');

const STAGGER = 90;     // ms between blocks revealed together
const FLY_MS = 1200;    // longest fly transition (see styles.css)

function typeIn(el) {
  const chars = Array.from(el.textContent);
  el.classList.remove('tw');
  if (!chars.length) return;
  const per = Math.max(16, Math.min(45, 900 / chars.length));
  let i = 0, last = null;
  el.classList.add('typing');
  const stop = () => el.classList.remove('typing');
  const tick = () => {
    if (last !== null && el.textContent !== last) return stop(); // language changed
    i++;
    if (i >= chars.length) {
      el.textContent = last = chars.join('');
      return setTimeout(stop, 700);
    }
    el.textContent = last = chars.slice(0, i).join('');
    setTimeout(tick, per);
  };
  tick();
}

function flyIn(el, delay) {
  el.style.setProperty('--d', delay + 'ms');
  el.classList.add('in');
  // Drop the reveal classes afterwards so the element's own transitions (e.g. .btn) come back.
  setTimeout(() => { el.classList.remove('fly', 'in'); el.style.removeProperty('--d'); }, delay + FLY_MS + 100);
}

if (!reduce && 'IntersectionObserver' in window) {
  root.classList.add('rv');
  const typed = [...document.querySelectorAll(TYPE)];
  const flies = [...document.querySelectorAll(FLY)];
  typed.forEach(el => el.classList.add('tw'));
  flies.forEach(el => el.classList.add('fly'));

  const io = new IntersectionObserver(entries => {
    const hits = entries.filter(e => e.isIntersecting).map(e => e.target);
    hits.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1);
    let n = 0;
    for (const el of hits) {
      io.unobserve(el);
      if (el.classList.contains('tw')) typeIn(el);
      else flyIn(el, 120 + n++ * STAGGER); // small lead so headings start first
    }
  }, { rootMargin: '0px 0px -6% 0px' });

  typed.concat(flies).forEach(el => io.observe(el));
}
