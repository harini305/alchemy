'use client';
import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { trainingTabs, testimonials } from '@/lib/content';
import { Horizon, img, mask, enquire, openCall, flipTap } from './ui';

// "7 – 27 Feb 2027, Ubud" grouped by studio, so long date lists stay short.
function groupDates(dates) {
  const groups = new Map();
  dates.forEach((d) => {
    const at = d.lastIndexOf(', ');
    const loc = at > -1 ? d.slice(at + 2) : '';
    const when = at > -1 ? d.slice(0, at) : d;
    groups.set(loc, [...(groups.get(loc) || []), when]);
  });
  return [...groups];
}

function QuoteStack() {
  const [order, setOrder] = useState(testimonials.map((_, i) => i));
  const wrap = useRef(null);
  const busy = useRef(false);
  const next = () => {
    if (busy.current) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const topEl = wrap.current.querySelector('[data-pos="0"]');
    const rotate = () => setOrder((o) => [...o.slice(1), o[0]]);
    if (reduce || !topEl) return rotate();
    busy.current = true;
    gsap.to(topEl, {
      y: 24, opacity: 0, duration: 0.32, ease: 'power2.in',
      onComplete: () => { rotate(); gsap.set(topEl, { clearProps: 'opacity,transform' }); busy.current = false; },
    });
  };
  return (
    <div className="quotes" ref={wrap} data-reveal>
      {order.map((qi, pos) => {
        const q = testimonials[qi];
        return (
          <button
            key={qi}
            type="button"
            className="quote"
            data-pos={pos}
            aria-hidden={pos !== 0}
            tabIndex={pos === 0 ? 0 : -1}
            onClick={next}
            aria-label={pos === 0 ? `${q.quote}, ${q.name}. Show next quote` : undefined}
            style={{ zIndex: 10 - pos, transform: `translateY(${-pos * 10}px) scale(${1 - pos * 0.04})`, opacity: pos > 2 ? 0 : 1 - pos * 0.25, transition: 'transform .45s cubic-bezier(.2,.7,.2,1), opacity .45s' }}
          >
            <p>“{q.quote}”</p>
            <footer><span>{q.name}, {q.role}</span><span>{pos === 0 ? `${qi + 1} of ${testimonials.length}` : ''}</span></footer>
          </button>
        );
      })}
    </div>
  );
}

export default function Trainings() {
  const [tab, setTab] = useState(0);
  const cards = useRef(null);
  const tabRefs = useRef([]);

  const choose = (i) => {
    if (i === tab) return;
    setTab(i);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) requestAnimationFrame(() => gsap.fromTo(cards.current.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06, clearProps: 'transform' }));
  };
  const onKey = (e, i) => {
    const n = trainingTabs.length;
    let to = null;
    if (e.key === 'ArrowRight') to = (i + 1) % n;
    if (e.key === 'ArrowLeft') to = (i - 1 + n) % n;
    if (to === null) return;
    e.preventDefault();
    choose(to);
    tabRefs.current[to]?.focus();
  };

  const group = trainingTabs[tab];

  return (
    <section className="section section--stone fit" id="trainings" aria-labelledby="trainings-title">
      <div className="inner">
        <div className="trainings__grid">
          <aside className="tpanel">
            <div className="head-row">
              <Horizon />
              <h2 id="trainings-title">Teacher trainings</h2>
            </div>
            <p data-reveal>
              Our trainings are rooted in non-dual Shaiva &amp; Shakta Tantra and follow the Alchemical Path, over 1000 hours of curriculum organised
              through the elements, from the 200 and 300 hour YTT to focused modules.
            </p>
            <div className="tpanel__seals" data-reveal>
              <span className="seal" style={mask('seal-rys200')} role="img" aria-label="Yoga Alliance RYS 200" />
              <span className="seal" style={mask('seal-rys300')} role="img" aria-label="Yoga Alliance RYS 300" />
            </div>
            <QuoteStack />
            <button type="button" className="btn btn--ghost-dark" onClick={openCall} data-reveal>Book a free discovery call</button>
          </aside>

          <div className="tmain">
            <div className="tabs" data-reveal role="tablist" aria-label="Training types">
              {trainingTabs.map((t, i) => (
                <button
                  key={t.key}
                  ref={(n) => (tabRefs.current[i] = n)}
                  type="button"
                  role="tab"
                  id={`tt-${t.key}`}
                  className="tab"
                  aria-selected={tab === i}
                  aria-controls="training-cards"
                  tabIndex={tab === i ? 0 : -1}
                  onClick={() => choose(i)}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="tcards" id="training-cards" role="tabpanel" aria-labelledby={`tt-${group.key}`} ref={cards}>
              {group.items.map((t) => (
                <article key={t.key} className="flip tcard" tabIndex={0} onClick={flipTap} aria-label={`${t.name}. ${t.next}`}>
                  <div className="flip__inner">
                    <div className="flip__face flip__front">
                      <div className="tcard__photo"><img src={img(t.src)} alt={t.alt} loading="lazy" /></div>
                      <div className="tcard__body">
                        <h3>{t.name}</h3>
                        <span className="tcard__where">{t.where}</span>
                        <span className="tcard__next">Next: {t.next}</span>
                      </div>
                    </div>
                    <div className="flip__face flip__back">
                      <h3>{t.name}</h3>
                      <div>
                        <span className="tcard__label">Dates</span>
                        {groupDates(t.dates).map(([loc, ds]) => <p key={loc || 'd'}>{loc && <b>{loc}: </b>}{ds.join(', ')}</p>)}
                      </div>
                      <div>
                        <span className="tcard__label">Investment</span>
                        {t.prices.map((d) => <p key={d}>{d}</p>)}
                      </div>
                      <div className="tcard__notes">{t.notes.map((n) => <p key={n}>{n}</p>)}</div>
                      <button type="button" className="btn btn--copper btn--sm" onClick={() => enquire(`${t.name}, ${t.next}`, t.next.includes('Uluwatu') ? 'uluwatu' : 'ubud')}>
                        Enquire
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
