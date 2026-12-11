'use client';
import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { pillars, press } from '@/lib/content';
import { Horizon, img, mask } from './ui';

const pressNames = { wallpaper: 'Wallpaper*', designboom: 'designboom', honeycombers: 'Honeycombers', insight: 'Insight Bali', liputan: 'Liputan 6', balinow: 'Bali NOW!' };
const pressSize = { wallpaper: [109, 25], designboom: [128, 21], honeycombers: [181, 15], insight: [93, 29], liputan: [120, 23], balinow: [86, 32] };

export default function About() {
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const frame = useRef(null);
  const busy = useRef(false);

  const choose = (i) => {
    if (i === active || busy.current) return;
    setActive(i);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const incoming = frame.current.querySelector('.layer--next');
    const im = incoming.querySelector('img');
    gsap.set(incoming, reduce ? { opacity: 0 } : { opacity: 1, clipPath: 'inset(100% 0% 0% 0%)' });
    im.src = img(pillars[i].src);
    im.alt = pillars[i].alt;
    busy.current = true;
    const done = () => { setShown(i); busy.current = false; };
    const start = () => {
      if (reduce) { gsap.fromTo(incoming, { opacity: 0 }, { opacity: 1, duration: 0.3, onComplete: done }); return; }
      // A shell-dome wipe rising from the floor.
      gsap.fromTo(incoming, { opacity: 1, clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.65, ease: 'power3.inOut', onComplete: done });
    };
    im.decode ? im.decode().then(start, start) : start();
  };

  return (
    <section className="section section--stone fit" id="about" aria-labelledby="about-title">
      <div className="inner">
        <div className="about__grid">
          <div className="about__text">
            <div className="head-row">
              <Horizon />
              <h2 id="about-title">Study, practice and community</h2>
            </div>
            <p data-reveal>
              At the AYMC we are committed to sharing the radically life affirming practices of traditional tantra and hatha yoga in a way that is
              accessible and relevant to the modern practitioner. We believe that a spiritual life is balanced through study, practice and community,
              and we humbly offer a place for people to study, practice and participate in community.
            </p>
            <div className="pillars" data-reveal role="group" aria-label="The three pillars">
              {pillars.map((p, i) => (
                <button key={p.key} type="button" className="pillar" aria-pressed={active === i} onClick={() => choose(i)} onMouseEnter={() => choose(i)} onFocus={() => choose(i)}>
                  <b>{p.term}</b>
                  <span>{p.sanskrit}</span>
                </button>
              ))}
            </div>
            <p className="about__note" data-reveal aria-live="polite">{pillars[active].note}</p>
            <div className="press" data-reveal>
              <span className="press__label">Featured in</span>
              {press.map((k) => (
                <span key={k} className="press__logo" role="img" aria-label={pressNames[k]} style={{ ...mask('press-' + k), width: pressSize[k][0], height: pressSize[k][1] }} />
              ))}
            </div>
          </div>
          <div className="trio" ref={frame}>
            <div className="trio__main">
              <div className="layer">
                <img src={img(pillars[shown].src)} alt={pillars[shown].alt} loading="lazy" />
              </div>
              <div className="layer layer--next" style={{ opacity: 0 }}>
                <img alt="" decoding="async" />
              </div>
              <span className="trio__caption">{pillars[active].term} ({pillars[active].sanskrit.toLowerCase()})</span>
            </div>
            <div className="trio__side"><img src={img('about-shell')} alt="Students walking beneath the bamboo shell roofs" loading="lazy" /></div>
            <div className="trio__circle"><img src={img('about-aerial')} alt="The Ubud shell shala from above, among flowering trees" loading="lazy" /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
