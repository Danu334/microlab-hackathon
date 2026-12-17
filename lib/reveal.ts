// Scroll reveals for the sections that the 3D scene does not animate.
// Headings are "typed" live (plain typewriter + red cursor); blocks fly down into place
// one after another. Triggered once per element. Off for reduced motion.
// Typing stops if the text changes under it.

// Only sections without a 3D object (board/ESP32, program/pins, about/cubes are left alone).
const TYPE = '#how h2, #mentors h2, #faq h2, #register h2';
const FLY = [
  '#board .intro', '#board .parts li',
  '#about > .wrap > .intro',
  '#how > .wrap > .intro', '#how .tiers li', '#how .card',
  '#mentors .card',
  '#faq details',
  '#reg-box > .intro', '#form > *',
  'footer .foot > *',
].join(', ');

const STAGGER = 90;     // ms between blocks revealed together
const FLY_MS = 1200;    // longest fly transition (see styles.css)

type Timers = Set<ReturnType<typeof setTimeout>>;

function later(timers: Timers, fn: () => void, ms: number) {
  const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
  timers.add(id);
}

function typeIn(el: Element, timers: Timers) {
  const chars = Array.from(el.textContent ?? '');
  el.classList.remove('tw');
  if (!chars.length) return;
  const per = Math.max(16, Math.min(45, 900 / chars.length));
  let i = 0, last: string | null = null;
  el.classList.add('typing');
  const stop = () => el.classList.remove('typing');
  const tick = () => {
    if (last !== null && el.textContent !== last) return stop(); // text changed under us
    i++;
    if (i >= chars.length) {
      el.textContent = last = chars.join('');
      return later(timers, stop, 700);
    }
    el.textContent = last = chars.slice(0, i).join('');
    later(timers, tick, per);
  };
  tick();
}

function flyIn(el: HTMLElement, delay: number, timers: Timers) {
  el.style.setProperty('--d', delay + 'ms');
  el.classList.add('in');
  // Drop the reveal classes afterwards so the element's own transitions (e.g. .btn) come back.
  later(timers, () => { el.classList.remove('fly', 'in'); el.style.removeProperty('--d'); }, delay + FLY_MS + 100);
}

export function initReveal(): () => void {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  if (reduce || !('IntersectionObserver' in window)) return () => {};

  const timers: Timers = new Set();
  root.classList.add('rv');
  const typed = [...document.querySelectorAll(TYPE)];
  const flies = [...document.querySelectorAll<HTMLElement>(FLY)];
  typed.forEach(el => el.classList.add('tw'));
  flies.forEach(el => el.classList.add('fly'));

  const io = new IntersectionObserver(entries => {
    const hits = entries.filter(e => e.isIntersecting).map(e => e.target as HTMLElement);
    hits.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1);
    let n = 0;
    for (const el of hits) {
      io.unobserve(el);
      if (el.classList.contains('tw')) typeIn(el, timers);
      else flyIn(el, 120 + n++ * STAGGER, timers); // small lead so headings start first
    }
  }, { rootMargin: '0px 0px -6% 0px' });

  [...typed, ...flies].forEach(el => io.observe(el));

  return () => {
    io.disconnect();
    timers.forEach(clearTimeout);
    timers.clear();
    root.classList.remove('rv');
    typed.forEach(el => el.classList.remove('tw', 'typing'));
    flies.forEach(el => { el.classList.remove('fly', 'in'); el.style.removeProperty('--d'); });
  };
}
