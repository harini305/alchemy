'use client';
import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { teachers } from '@/lib/content';
import { Horizon, img, openSchedule, flipTap } from './ui';

export default function Teachers() {
  const [loc, setLoc] = useState('ubud');
  const rail = useRef(null);
  const drag = useRef(null);

  const switchTo = (l) => {
    if (l === loc) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setLoc(l); rail.current.scrollLeft = 0; return; }
    gsap.to(rail.current, {
      opacity: 0, duration: 0.2, ease: 'power1.in',
      onComplete: () => {
        setLoc(l);
        rail.current.scrollLeft = 0;
        gsap.to(rail.current, { opacity: 1, duration: 0.35, ease: 'power1.out', delay: 0.05 });
      },
    });
  };

  // Mouse drag to scroll (touch and trackpads scroll natively).
  const onDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag.current = { x: e.clientX, left: rail.current.scrollLeft, moved: false };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) { d.moved = true; rail.current.classList.add('is-dragging'); }
    if (d.moved) rail.current.scrollLeft = d.left - dx;
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d && d.moved) {
      rail.current.classList.remove('is-dragging');
      // let snap settle on the nearest card
      const w = rail.current.querySelector('.tcardp')?.getBoundingClientRect().width || 1;
      const gap = 14;
      rail.current.scrollTo({ left: Math.round(rail.current.scrollLeft / (w + gap)) * (w + gap), behavior: 'smooth' });
    }
  };
  const onKey = (e) => {
    if (e.target !== rail.current) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const w = rail.current.querySelector('.tcardp')?.getBoundingClientRect().width || 280;
      rail.current.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * (w + 14), behavior: 'smooth' });
    }
  };

  const list = teachers[loc];
  const name = loc === 'ubud' ? 'Ubud' : 'Uluwatu';

  return (
    <section className="section section--stone fit" id="teachers" aria-labelledby="teachers-title">
      <div className="inner">
        <div className="teachers__head">
          <div>
            <div className="head-row">
              <Horizon />
              <h2 id="teachers-title">Teachers</h2>
            </div>
            <p data-reveal>
              Our teachers have decades of diverse teaching experience between them and are committed to deepening their own lifelong path of growth.
              {' '}{list.length} teachers in {name}; drag the row for more, and turn a card for their story.
            </p>
          </div>
          <div className="switch" role="group" aria-label="Studio">
            <button type="button" aria-pressed={loc === 'ubud'} onClick={() => switchTo('ubud')}>Ubud</button>
            <button type="button" aria-pressed={loc === 'uluwatu'} onClick={() => switchTo('uluwatu')}>Uluwatu</button>
          </div>
        </div>
        <div
          className="rail"
          ref={rail}
          tabIndex={0}
          aria-label={`${name} teachers, scroll sideways`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          onKeyDown={onKey}
        >
          {list.map((t) => (
            <article key={t.key} className="flip tcardp" tabIndex={0} onClick={flipTap} aria-label={`${t.name}, teaches ${t.classes}`}>
              <div className="flip__inner">
                <div className="flip__face flip__front">
                  <img src={img('t-' + t.key)} alt={`Portrait of ${t.name}`} loading="lazy" draggable="false" />
                  <div className="tcardp__cap"><b>{t.name}</b><span>{t.classes}</span></div>
                </div>
                <div className="flip__face flip__back">
                  <h3>{t.name}</h3>
                  {t.role && <span className="role">{t.role}</span>}
                  <p>{t.bio}</p>
                  <button type="button" className="btn btn--copper btn--sm" onClick={() => openSchedule('classes', loc)}>See their classes</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
