'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { recovery } from '@/lib/content';
import { Horizon, img, openSchedule, openVideo } from './ui';

const REST = [
  { x: 0, y: 0, r: -2 },
  { x: 18, y: -10, r: 3 },
  { x: -16, y: -18, r: -5 },
  { x: 8, y: -26, r: 6 },
];

function Stack() {
  const [order, setOrder] = useState(recovery.stack.map((_, i) => i));
  const root = useRef(null);
  const busy = useRef(false);
  const drag = useRef(null);

  // place cards at their resting spots whenever order changes
  useEffect(() => {
    const cards = root.current.querySelectorAll('.stack__card');
    order.forEach((ci, pos) => {
      const r = REST[Math.min(pos, REST.length - 1)];
      gsap.set(cards[ci], { zIndex: 10 - pos });
      gsap.to(cards[ci], { x: r.x, y: r.y, rotation: r.r, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
    });
  }, [order]);

  const shuffle = (dir = 1) => {
    if (busy.current) return;
    const cards = root.current.querySelectorAll('.stack__card');
    const topEl = cards[order[0]];
    const rotate = () => setOrder((o) => [...o.slice(1), o[0]]);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return rotate();
    busy.current = true;
    // the top card swings out in an arc, then slides in at the back
    gsap.timeline({ onComplete: () => { busy.current = false; } })
      .to(topEl, { x: dir * 260, y: -40, rotation: dir * 14, duration: 0.32, ease: 'power2.in' })
      .add(() => { gsap.set(topEl, { zIndex: 1 }); rotate(); });
  };

  const onDown = (e) => { drag.current = { x: e.clientX, id: e.pointerId, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); };
  const onMove = (e) => {
    const d = drag.current;
    if (!d || busy.current) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    gsap.set(e.currentTarget, { x: dx, rotation: dx / 30 });
  };
  const onUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 70) shuffle(Math.sign(dx));
    else if (!d.moved) shuffle(1);
    else { const r = REST[0]; gsap.to(e.currentTarget, { x: r.x, y: r.y, rotation: r.r, duration: 0.35, ease: 'power3.out' }); }
  };

  return (
    <div className="stack" ref={root}>
      {recovery.stack.map((s, i) => {
        const isTop = order[0] === i;
        return (
          <button
            key={s.src}
            type="button"
            className="stack__card"
            tabIndex={isTop ? 0 : -1}
            aria-hidden={!isTop}
            aria-label={isTop ? `${s.alt}. Show next photo` : undefined}
            onPointerDown={isTop ? onDown : undefined}
            onPointerMove={isTop ? onMove : undefined}
            onPointerUp={isTop ? onUp : undefined}
            onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); shuffle(e.key === 'ArrowRight' ? 1 : -1); } }}
            onClick={(e) => { if (e.detail === 0) shuffle(1); }}
          >
            <img src={img(s.src)} alt="" loading="lazy" draggable="false" />
          </button>
        );
      })}
      <span className="stack__hint" aria-hidden="true">Tap or swipe the photos</span>
    </div>
  );
}

export default function Recovery() {
  const [offer, setOffer] = useState(false);
  const [part, setPart] = useState(0);
  useEffect(() => { setOffer(Date.now() < new Date(recovery.offerUntil).getTime()); }, []);

  return (
    <section className="section section--dark section--glow fit" id="recovery" aria-labelledby="recovery-title">
      <div className="inner">
        <div className="recovery__grid">
          <Stack />
          <div className="recovery__content">
            <div className="head-row">
              <Horizon />
              <h2 id="recovery-title">Heat, cold and stillness</h2>
            </div>
            <p className="recovery__lead" data-reveal>
              Pause, reconnect and find your rhythm through the contrast of heat, cold and stillness. Enjoy Recovery at both studios as a standalone
              ritual or after your yoga practice.
            </p>
            <div className="parts" data-reveal>
              <div className="parts__tabs" role="group" aria-label="The Recovery ritual">
                {recovery.parts.map((p, i) => (
                  <button key={p.name} type="button" className="pill" aria-pressed={part === i} onClick={() => setPart(i)} onMouseEnter={() => setPart(i)} onFocus={() => setPart(i)}>{p.name}</button>
                ))}
              </div>
              <p className="parts__text" aria-live="polite">{recovery.parts[part].text}</p>
            </div>
            <div className="prices" data-reveal>
              {recovery.prices.map((p) => (
                <div key={p.name} className="price-row">
                  <div><b>{p.name}</b><span>{p.note}</span></div>
                  <em>{p.price}</em>
                </div>
              ))}
            </div>
            <p className="hours" data-reveal><b>Open Monday to Sunday:</b> {recovery.sessions.join(', ')}</p>
            {offer && <p className="offer">Ubud only, until 31 Dec: a free fresh coconut with every Recovery session.</p>}
            <div className="row-ctas" data-reveal>
              <button type="button" className="btn btn--copper" onClick={() => openSchedule('recovery', 'ubud')}>Book Recovery in Ubud</button>
              <button type="button" className="btn btn--ghost-light" onClick={() => openSchedule('recovery', 'uluwatu')}>Book in Uluwatu</button>
              <button type="button" className="btn btn--ghost-light" onClick={() => openVideo(recovery.video)}>Watch the film</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
