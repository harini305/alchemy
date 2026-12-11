'use client';
import { useEffect, useRef, useState } from 'react';
import { momence, calendly, contact } from '@/lib/content';

const TABS = [
  { key: 'classes', label: 'Classes' },
  { key: 'events', label: 'Events' },
  { key: 'recovery', label: 'Recovery' },
];

function widgetDoc(cfg) {
  const attrs = Object.entries({ teacher_ids: '[]', location_ids: '[]', tag_ids: '[]', default_filter: 'show-all', locale: 'en', ...cfg })
    .map(([k, v]) => `${k}="${v}"`)
    .join(' ');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base target="_blank">
<style>:root{--momenceColorBackground:#ffffff;--momenceColorPrimary:172,96,7;--momenceColorBlack:29,22,18;}body{margin:0;padding:12px 16px;font-family:system-ui,sans-serif;}</style></head>
<body><div id="ribbon-schedule"></div><script async type="module" ${attrs} src="${momence.plugin}"></script></body></html>`;
}

function useTrap(open, ref, onClose) {
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const node = ref.current;
    const focusables = () => [...node.querySelectorAll('button, a[href], iframe, input, select, textarea, [tabindex]:not([tabindex="-1"])')];
    focusables()[0]?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab') return;
      const f = focusables();
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev && prev.focus && prev.focus(); };
  }, [open, ref, onClose]);
}

export function ScheduleSheet() {
  const [state, setState] = useState(null); // { tab, loc }
  const ref = useRef(null);
  const close = useRef(() => setState(null)).current;
  useEffect(() => {
    const on = (e) => setState({ tab: e.detail?.tab || 'classes', loc: e.detail?.loc || 'ubud' });
    window.addEventListener('aymc:schedule', on);
    return () => window.removeEventListener('aymc:schedule', on);
  }, []);
  useTrap(!!state, ref, close);
  if (!state) return null;
  const cfg = momence.widgets[state.tab][state.loc];
  const where = contact.locations[state.loc].name;
  return (
    <>
      <div className="scrim" onClick={close} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" ref={ref}>
        <div className="sheet__head">
          <h2 id="sheet-title">Book at AYMC {where}</h2>
          <button type="button" className="close-x" aria-label="Close schedule" onClick={close} />
        </div>
        <div className="sheet__controls">
          <div className="switch" role="group" aria-label="What to book">
            {TABS.map((t) => (
              <button key={t.key} type="button" aria-pressed={state.tab === t.key} onClick={() => setState({ ...state, tab: t.key })}>{t.label}</button>
            ))}
          </div>
          <div className="switch" role="group" aria-label="Studio">
            {['ubud', 'uluwatu'].map((l) => (
              <button key={l} type="button" aria-pressed={state.loc === l} onClick={() => setState({ ...state, loc: l })}>{contact.locations[l].name}</button>
            ))}
          </div>
        </div>
        <p className="sheet__note">Times show in your device’s time zone; Bali is GMT+8. Passes and bookings complete securely with Momence. All purchases are final.</p>
        <div className="sheet__body">
          <iframe key={state.tab + state.loc} title={`${TABS.find((t) => t.key === state.tab).label} schedule, AYMC ${where}`} srcDoc={widgetDoc(cfg)} />
        </div>
      </div>
    </>
  );
}

export function CallDialog() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useRef(() => setOpen(false)).current;
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener('aymc:call', on);
    return () => window.removeEventListener('aymc:call', on);
  }, []);
  useTrap(open, ref, close);
  if (!open) return null;
  const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  return (
    <>
      <div className="scrim" onClick={close} />
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="call-title" ref={ref}>
        <div className="dialog__bar">
          <h2 id="call-title" style={{ fontSize: 20 }}>Book a free 20-minute discovery call with Ashton</h2>
          <button type="button" className="close-x" aria-label="Close" onClick={close} />
        </div>
        <iframe title="Discovery call booking" src={`${calendly}?embed_domain=${host}&embed_type=Inline&hide_gdpr_banner=1&background_color=f3f1ec&primary_color=ac6007`} />
      </div>
    </>
  );
}

export function VideoDialog() {
  const [id, setId] = useState(null);
  const ref = useRef(null);
  const close = useRef(() => setId(null)).current;
  useEffect(() => {
    const on = (e) => setId(e.detail.id);
    window.addEventListener('aymc:video', on);
    return () => window.removeEventListener('aymc:video', on);
  }, []);
  useTrap(!!id, ref, close);
  if (!id) return null;
  return (
    <>
      <div className="scrim" onClick={close} />
      <div className="dialog dialog--video" role="dialog" aria-modal="true" aria-label="Recovery film" ref={ref}>
        <div className="dialog__bar"><button type="button" className="close-x" aria-label="Close video" onClick={close} /></div>
        <iframe title="Recovery at AYMC" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
      </div>
    </>
  );
}
