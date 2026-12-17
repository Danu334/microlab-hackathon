import { STRINGS } from './i18n.js';

// Organizers: edit here. Leave date empty to show "TBA" (translated).
const CONFIG = { date: '', location: '' };

const LANGS = ['ro', 'en', 'ru'];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let lang = 'ro';
let seats = null;
let token = null;
const t = (k, n) => (STRINGS[lang][k] ?? STRINGS.ro[k] ?? k).replace('{n}', n ?? '');

function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  let s = null;
  try { s = localStorage.getItem('lang'); } catch {}
  return [q, s].find(v => LANGS.includes(v)) || 'ro';
}

function applyLang(l, fromUser) {
  lang = l;
  document.documentElement.lang = l;
  if (fromUser) { try { localStorage.setItem('lang', l); } catch {} $('#lang').value = l; }
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n, el.dataset.n); });
  $$('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  $$('#year option[value]').forEach(o => { if (/^\d$/.test(o.value)) o.textContent = t('f.yearN', o.value); });
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  document.title = t('meta.title');
  $('meta[name=description]').content = t('meta.desc');
  $('#nav').setAttribute('aria-label', t('nav.menu'));
  if (CONFIG.date) $('#cfg-date').textContent = CONFIG.date;
  if (CONFIG.location) $('#cfg-place').textContent = CONFIG.location;
  renderSeats();
  $('#submit').textContent = t($('#submit').disabled ? 'f.sending' : 'f.submit');
  $('#copy').textContent = t('ok.copy');
  $$('.err').forEach(e => { e.textContent = t(e.dataset.key); });
  if (!$('#form-msg').hidden && $('#form-msg').dataset.key) $('#form-msg').textContent = t($('#form-msg').dataset.key);
}

function renderSeats() {
  const box = $('#seats');
  if (!seats) { box.hidden = true; return; }
  $('#seats-n').textContent = `${seats.left} / ${seats.capacity} ${t('hero.seats')}`;
  $('#seats dt').textContent = '';
  $('#seats dt').hidden = true;
  box.hidden = false;
}

async function loadSeats() {
  try {
    const r = await fetch('/api/seats');
    if (!r.ok) return;
    const d = await r.json();
    if (Number.isFinite(d.left) && Number.isFinite(d.capacity)) { seats = d; renderSeats(); }
  } catch {}
}

// ---- form ----
const form = $('#form');
const msg = $('#form-msg');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setErr(name, key) {
  const el = form.elements[name];
  const holder = el.closest('.field');
  let e = $(`#${name}-err`);
  if (!key) {
    el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby');
    e?.remove(); return;
  }
  if (!e) { e = document.createElement('p'); e.id = `${name}-err`; e.className = 'err'; holder.append(e); }
  e.dataset.key = key; e.textContent = t(key);
  el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', e.id);
}

function validate() {
  const v = Object.fromEntries(new FormData(form));
  const bad = [];
  const need = (n, key = 'err.required') => { const ok = (v[n] || '').toString().trim(); setErr(n, ok ? null : key); if (!ok) bad.push(n); return ok; };
  ['fullName', 'faculty', 'group', 'year'].forEach(n => need(n));
  if (need('email') && !EMAIL.test(v.email.trim())) { setErr('email', 'err.email'); bad.push('email'); }
  const c = form.elements.consent.checked;
  setErr('consent', c ? null : 'err.consent'); if (!c) bad.push('consent');
  return bad;
}

function showMsg(key) { msg.dataset.key = key; msg.textContent = t(key); msg.hidden = false; }

form.addEventListener('submit', async ev => {
  ev.preventDefault();
  msg.hidden = true; delete msg.dataset.key;
  const bad = validate();
  if (bad.length) { showMsg('err.fix'); form.elements[bad[0]].focus(); return; }
  const f = form.elements, btn = $('#submit');
  const body = {
    fullName: f.fullName.value.trim(), email: f.email.value.trim(), faculty: f.faculty.value, group: f.group.value.trim(),
    year: f.year.value, github: f.github.value.trim(), lang: f.lang.value, consent: f.consent.checked
  };
  btn.disabled = true; btn.textContent = t('f.sending');
  try {
    const r = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (r.status === 201 && d.token) {
      token = d.token;
      $('#token').textContent = token;
      $('#reg-box').hidden = true;
      const s = $('#success'); s.hidden = false; s.focus();
      loadSeats();
      return;
    }
    if (r.status === 400 && d.error === 'invalid' && Array.isArray(d.fields)) {
      const known = d.fields.filter(n => f[n]);
      known.forEach(n => setErr(n, n === 'email' ? 'err.email' : n === 'consent' ? 'err.consent' : 'err.invalid'));
      showMsg('err.fix'); (known[0] && f[known[0]]).focus?.();
    } else if (r.status === 409 && d.error === 'duplicate') { setErr('email', 'err.duplicate'); f.email.focus(); }
    else if (r.status === 409 && d.error === 'full') showMsg('err.full');
    else showMsg('err.generic');
  } catch { showMsg('err.generic'); }
  btn.disabled = false; btn.textContent = t('f.submit');
});

$('#copy').addEventListener('click', async () => {
  const b = $('#copy');
  try { await navigator.clipboard.writeText(token); } catch {
    const r = document.createRange(); r.selectNodeContents($('#token')); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  b.textContent = t('ok.copied'); setTimeout(() => { b.textContent = t('ok.copy'); }, 1800);
});

$$('[data-lang]').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang, true)));

lang = pickLang();
$('#lang').value = lang;
applyLang(lang, false);
loadSeats();
