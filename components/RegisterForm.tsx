'use client';

import { useRef, useState } from 'react';
import { SEATS_REFRESH } from './SeatsCounter';
import { t } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterForm({ locale, dict }: { locale: Locale; dict: Record<string, string> }) {
  const tt = (k: string, n?: string | number) => t(dict, k, n);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msgKey, setMsgKey] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const tokenRef = useRef<HTMLOutputElement>(null);

  const fieldProps = (name: string) => errs[name]
    ? { 'aria-invalid': true as const, 'aria-describedby': `${name}-err` } : {};
  const Err = ({ name }: { name: string }) => errs[name]
    ? <p id={`${name}-err`} className="err" data-key={errs[name]}>{tt(errs[name])}</p> : null;

  function validate() {
    const f = formRef.current!.elements as unknown as Record<string, HTMLInputElement>;
    const next: Record<string, string> = {};
    const bad: string[] = [];
    for (const n of ['fullName', 'faculty', 'group', 'year']) if (!f[n].value.trim()) { next[n] = 'err.required'; bad.push(n); }
    if (!f.email.value.trim()) { next.email = 'err.required'; bad.push('email'); }
    else if (!EMAIL.test(f.email.value.trim())) { next.email = 'err.email'; bad.push('email'); }
    if (!f.consent.checked) { next.consent = 'err.consent'; bad.push('consent'); }
    // legacy order: required fields, then email, then consent
    bad.sort((a, b) => ['fullName', 'faculty', 'group', 'year', 'email', 'consent'].indexOf(a) - ['fullName', 'faculty', 'group', 'year', 'email', 'consent'].indexOf(b));
    return { next, bad };
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setMsgKey(null);
    const { next, bad } = validate();
    const f = formRef.current!.elements as unknown as Record<string, HTMLInputElement>;
    setErrs(next);
    if (bad.length) { setMsgKey('err.fix'); f[bad[0]].focus(); return; }
    const body = {
      fullName: f.fullName.value.trim(), email: f.email.value.trim(), faculty: f.faculty.value, group: f.group.value.trim(),
      year: f.year.value, github: f.github.value.trim(), lang: f.lang.value, consent: f.consent.checked,
    };
    setSending(true);
    try {
      const r = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 201 && d.token) {
        setToken(d.token);
        window.dispatchEvent(new Event(SEATS_REFRESH));
        setTimeout(() => successRef.current?.focus(), 0);
        return; // legacy leaves the button disabled; the form is hidden
      }
      if (r.status === 400 && d.error === 'invalid' && Array.isArray(d.fields)) {
        const known: string[] = d.fields.filter((n: string) => f[n]);
        const e2: Record<string, string> = {};
        known.forEach(n => { e2[n] = n === 'email' ? 'err.email' : n === 'consent' ? 'err.consent' : 'err.invalid'; });
        setErrs(e2); setMsgKey('err.fix'); f[known[0]]?.focus?.();
      } else if (r.status === 409 && d.error === 'duplicate') { setErrs({ email: 'err.duplicate' }); f.email.focus(); }
      else if (r.status === 409 && d.error === 'full') setMsgKey('err.full');
      else setMsgKey('err.generic');
    } catch { setMsgKey('err.generic'); }
    setSending(false);
  }

  async function copy() {
    try { await navigator.clipboard.writeText(token!); } catch {
      const r = document.createRange(); r.selectNodeContents(tokenRef.current!);
      const s = getSelection(); s?.removeAllRanges(); s?.addRange(r);
    }
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  }

  return (
    <>
      <div id="reg-box" hidden={!!token}>
        <p className="intro">{tt('reg.intro')}</p>
        <form id="form" ref={formRef} noValidate onSubmit={onSubmit}>
          <div className="field"><label htmlFor="fullName">{tt('f.fullName')}</label><input id="fullName" name="fullName" autoComplete="name" required {...fieldProps('fullName')} /><Err name="fullName" /></div>
          <div className="field"><label htmlFor="email">{tt('f.email')}</label><input id="email" name="email" type="email" autoComplete="email" required {...fieldProps('email')} /><Err name="email" /></div>
          <div className="row">
            <div className="field"><label htmlFor="faculty">{tt('f.faculty')}</label>
              <select id="faculty" name="faculty" required {...fieldProps('faculty')}><option value="">{tt('f.select')}</option><option>FCIM</option><option>FET</option><option>FEIE</option><option>FIMIT</option><option value="Altă facultate">{tt('f.other')}</option></select><Err name="faculty" /></div>
            <div className="field"><label htmlFor="group">{tt('f.group')}</label><input id="group" name="group" placeholder="TI-231" required {...fieldProps('group')} /><Err name="group" /></div>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="year">{tt('f.year')}</label>
              <select id="year" name="year" required {...fieldProps('year')}><option value="">{tt('f.select')}</option>{['1', '2', '3', '4'].map(n => <option key={n} value={n}>{tt('f.yearN', n)}</option>)}<option value="Master">{tt('f.master')}</option></select><Err name="year" /></div>
            <div className="field"><label htmlFor="lang">{tt('f.lang')}</label>
              <select id="lang" name="lang" defaultValue={locale}><option value="ro">Română</option><option value="en">English</option><option value="ru">Русский</option></select></div>
          </div>
          <div className="field"><label htmlFor="github">{tt('f.github')}</label><input id="github" name="github" autoComplete="off" autoCapitalize="none" /></div>
          <div className="field check"><input id="consent" name="consent" type="checkbox" required {...fieldProps('consent')} /><label htmlFor="consent">{tt('f.consent')}</label><Err name="consent" /></div>
          <p id="form-msg" className="msg" role="alert" hidden={!msgKey}>{msgKey ? tt(msgKey) : ''}</p>
          <button className="btn" type="submit" id="submit" disabled={sending}>{tt(sending ? 'f.sending' : 'f.submit')}</button>
        </form>
      </div>
      <div id="success" className="ok" hidden={!token} tabIndex={-1} ref={successRef}>
        <h3>{tt('ok.h')}</h3>
        <div className="token-row"><output id="token" className="token mono" ref={tokenRef}>{token}</output><button className="btn btn-ghost" type="button" id="copy" onClick={copy}>{tt(copied ? 'ok.copied' : 'ok.copy')}</button></div>
        <p>{tt('ok.p')}</p>
      </div>
    </>
  );
}
