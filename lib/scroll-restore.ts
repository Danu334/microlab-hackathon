// Full-page language switches reload the page; keep the reader where they were.
// Also fixes deep links (#faq): the browser jumps before the 3D scene has laid out the page.
const KEY = 'restoreY';
const HEADER = 72; // same offset scene.ts uses for in-page anchor scrolling

export function rememberScroll() {
  try { sessionStorage.setItem(KEY, String(window.scrollY)); } catch {}
}

export function restoreScroll() {
  let y: number | null = null;
  try {
    const v = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (v !== null && Number.isFinite(Number(v))) y = Number(v);
  } catch {}
  if (y === null && location.hash.length > 1) {
    let el: Element | null = null;
    try { el = document.querySelector(location.hash); } catch {}
    if (el) y = el.getBoundingClientRect().top + window.scrollY - HEADER;
  }
  if (y !== null) window.scrollTo(0, Math.max(0, y));
}
