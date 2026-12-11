'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { classes, otherClasses, passes, teachersFor } from '@/lib/content';
import { ribReveal, supportsConicMask, clearMask } from '@/lib/ribs';
import { Horizon, img, mask, openSchedule, flipTap } from './ui';

const all = [...classes, ...otherClasses];
const STEP = 360 / classes.length;
const ECHO = { x: 50, y: 100, from: -90, span: 180, n: 5, order: 'inout' };

export default function Classes() {
  const [sel, setSel] = useState(0); // index into `all`
  const [turn, setTurn] = useState(0); // cumulative ring rotation (deg)
  const photo = useRef(null);
  const top = useRef(0);
  const queued = useRef(null);
  const busy = useRef(false);
  const dialRefs = useRef([]);

  const swapPhoto = async (i) => {
    if (busy.current) { queued.current = i; return; }
    busy.current = true;
    const layers = photo.current.querySelectorAll('.layer');
    const inL = layers[1 - top.current];
    const outL = layers[top.current];
    const im = inL.querySelector('img');
    inL.style.opacity = '0';
    im.src = img(all[i].src);
    im.alt = all[i].alt;
    try { await im.decode(); } catch (_) {}
    outL.style.zIndex = '1';
    inL.style.zIndex = '2';
    const finish = () => {
      clearMask(inL);
      outL.querySelector('img').alt = '';
      top.current = 1 - top.current;
      busy.current = false;
      if (queued.current !== null && queued.current !== i) { const q = queued.current; queued.current = null; swapPhoto(q); }
      else queued.current = null;
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !supportsConicMask()) {
      gsap.fromTo(inL, { opacity: 0 }, { opacity: 1, duration: 0.35, onComplete: finish });
    } else {
      const tl = ribReveal(inL, ECHO, { duration: 0.7, stagger: 0.05, ease: 'power2.inOut' });
      inL.style.opacity = '1';
      tl.eventCallback('onComplete', finish);
    }
  };

  const hoverTimer = useRef(null);

  // rotate: false keeps the ring still, so a hovered glyph never slides out from under the cursor
  const choose = (i, rotate = true) => {
    if (i === sel && !rotate) return;
    if (i === sel && (((turn + i * STEP) % 360) + 360) % 360 === 0) return;
    if (rotate && i < classes.length) {
      // rotate the ring the short way so the chosen glyph sits at 12 o'clock
      const target = -i * STEP;
      let delta = (target - turn) % 360;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      setTurn(turn + delta);
    }
    if (i === sel) return;
    setSel(i);
    swapPhoto(i);
  };

  // Hover preview with a short intent delay, so sweeping across the ring doesn't swap every photo.
  const hoverIn = (i) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => choose(i, false), 90);
  };
  const hoverOut = () => clearTimeout(hoverTimer.current);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const onDialKey = (e, i) => {
    const n = classes.length;
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n;
    if (next === null) return;
    e.preventDefault();
    choose(next);
    dialRefs.current[next]?.focus();
  };

  const c = all[sel];
  const taught = teachersFor(c.match === undefined ? c.name : c.match);
  const byLoc = (loc) => taught.filter((t) => t.loc === loc).map((t) => t.name.split(' ')[0]);
  const ubud = byLoc('ubud');
  const ulu = byLoc('uluwatu');
  const dialSel = sel < classes.length ? sel : -1;

  return (
    <section className="section section--dark fit" id="classes" aria-labelledby="classes-title">
      <div className="inner">
        <div className="classes__grid">
          <div className="dial" data-reveal>
            <div className="dial__track" aria-hidden="true" />
            <div className="dial__photo" ref={photo}>
              <div className="layer" style={{ zIndex: 2 }}><img src={img(all[0].src)} alt={all[0].alt} loading="lazy" /></div>
              <div className="layer" style={{ zIndex: 1, opacity: 0 }}><img alt="" decoding="async" /></div>
            </div>
            <div className="dial__ring" style={{ transform: `rotate(${turn}deg)` }} role="tablist" aria-label="The elements">
              {classes.map((el, i) => {
                const a = (i * STEP - 90) * (Math.PI / 180);
                return (
                  <button
                    key={el.key}
                    ref={(n) => (dialRefs.current[i] = n)}
                    type="button"
                    role="tab"
                    className="glyph"
                    aria-selected={dialSel === i}
                    aria-controls="class-panel"
                    tabIndex={dialSel === i || (dialSel === -1 && i === 0) ? 0 : -1}
                    style={{ left: `${50 + 41 * Math.cos(a)}%`, top: `${50 + 41 * Math.sin(a)}%` }}
                    onClick={() => { clearTimeout(hoverTimer.current); choose(i); }}
                    onMouseEnter={() => hoverIn(i)}
                    onMouseLeave={hoverOut}
                    onKeyDown={(e) => onDialKey(e, i)}
                  >
                    <span className="glyph__in" style={{ transform: `rotate(${-turn}deg)` }}>
                      <span className="glyph__icon" style={mask(el.icon)} aria-hidden="true" />
                      <span className="glyph__label">{el.name}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="classes__panel">
            <div className="head-row">
              <Horizon />
              <h2 id="classes-title">Classes for every element</h2>
            </div>
            <div className="more-classes" data-reveal role="tablist" aria-label="More classes">
              {otherClasses.map((o, j) => {
                const i = classes.length + j;
                return (
                  <button key={o.key} type="button" role="tab" className="pill" aria-selected={sel === i} aria-controls="class-panel" onClick={() => choose(i)}>
                    {o.name}
                  </button>
                );
              })}
            </div>
            <div id="class-panel" role="tabpanel" aria-live="polite" data-reveal className="classes__panel" style={{ gap: 'inherit' }}>
              <h3>{c.name}{c.note ? ` (${c.note.toLowerCase()})` : ''}</h3>
              <p className="classes__text">{c.text}</p>
              {(ubud.length > 0 || ulu.length > 0) && (
                <div className="taught">
                  {ubud.length > 0 && <p><strong style={{ color: 'var(--on-dark)' }}>Ubud:</strong> {ubud.join(', ')}</p>}
                  {ulu.length > 0 && <p><strong style={{ color: 'var(--on-dark)' }}>Uluwatu:</strong> {ulu.join(', ')}</p>}
                </div>
              )}
              <div className="row-ctas">
                <button type="button" className="btn btn--copper" onClick={() => openSchedule('classes', 'ubud')}>See it on the Ubud schedule</button>
                <button type="button" className="btn btn--ghost-light" onClick={() => openSchedule('classes', 'uluwatu')}>Uluwatu schedule</button>
              </div>
            </div>
          </div>
        </div>

        <div className="passes" data-reveal>
          {passes.map((p) => (
            <div key={p.name} className="flip pass" tabIndex={0} onClick={flipTap} aria-label={`${p.name}, ${p.price}`}>
              <div className="flip__inner">
                <div className="flip__face flip__front">
                  <span className="pass__name">{p.name}</span>
                  <span className="pass__price">{p.price}</span>
                </div>
                <div className="flip__face flip__back">
                  <span title={p.terms}>{p.short}</span>
                  <button type="button" onClick={() => openSchedule('classes', 'ubud')}>Buy a pass</button>
                </div>
              </div>
            </div>
          ))}
          <div className="passes__note">
            <strong>Class passes work in both studios</strong>
            <span>Drop-in: contact for price. Children under 8 join for free. All purchases are final.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
