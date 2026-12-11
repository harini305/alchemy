'use client';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { heroSlides, contact } from '@/lib/content';
import { ribReveal, supportsConicMask, clearMask } from '@/lib/ribs';
import { openSchedule, mask } from './ui';

gsap.registerPlugin(useGSAP);

// Bamboo-rib fan: per change the pivot moves along the frame edge,
// and the rib count and stagger order vary. Pivots never sit on a face.
const FANS = [
  { x: 0, y: 100, from: 0, span: 90, n: 9, order: 'lr' }, // bottom-left corner
  { x: 100, y: 100, from: 270, span: 90, n: 6, order: 'rl' }, // bottom-right corner
  { x: 50, y: 0, from: 90, span: 180, n: 8, order: 'outin' }, // top centre, down into the vault
  { x: 50, y: 100, from: -90, span: 180, n: 7, order: 'inout' }, // bottom centre
];
const HOLD = 6.5;
const srcset = (name) => `/images/${name}-1440.webp 1440w, /images/${name}.webp 1920w`;

export default function Hero() {
  const root = useRef(null);

  useGSAP(
    () => {
      const el = root.current;
      const zoom = el.querySelector('.hero__zoom');
      const layers = [...el.querySelectorAll('.hero__layer')];
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const canMask = supportsConicMask();
      if (!reduce) gsap.fromTo(zoom, { scale: 1 }, { scale: 1.035, duration: 9, ease: 'sine.inOut', repeat: -1, yoyo: true, force3D: true });

      let index = 0;
      let top = 0;
      let change = 0;
      let busy = false;
      let visible = true;
      let timer;
      let tl;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.2 });
      io.observe(el);
      const schedule = () => { timer = gsap.delayedCall(HOLD, next); };

      async function next() {
        if (busy) return;
        if (!visible || document.hidden) return schedule();
        busy = true;
        const to = (index + 1) % heroSlides.length;
        const inLayer = layers[1 - top];
        const outLayer = layers[top];
        const img = inLayer.querySelector('img');
        inLayer.style.opacity = '0';
        img.srcset = srcset(heroSlides[to].src);
        img.src = `/images/${heroSlides[to].src}-1440.webp`;
        img.style.objectPosition = heroSlides[to].pos;
        try { await img.decode(); } catch (_) { /* still swap */ }
        outLayer.style.zIndex = '1';
        inLayer.style.zIndex = '2';
        const finish = () => {
          clearMask(inLayer);
          img.alt = heroSlides[to].alt;
          outLayer.querySelector('img').alt = '';
          top = 1 - top;
          index = to;
          busy = false;
          schedule();
        };
        if (reduce || !canMask) {
          tl = gsap.fromTo(inLayer, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'sine.inOut', onComplete: finish });
        } else {
          const fan = FANS[change % FANS.length];
          change += 1;
          tl = ribReveal(inLayer, fan, { duration: 1.9, stagger: 0.07, ease: 'power2.inOut' }); // mask applied before paint
          inLayer.style.opacity = '1';
          tl.eventCallback('onComplete', finish);
        }
      }
      schedule();
      return () => { timer && timer.kill(); tl && tl.kill(); io.disconnect(); };
    },
    { scope: root }
  );

  return (
    <section className="hero" id="home" ref={root} aria-label="Alchemy Yoga & Meditation Center">
      <div className="hero__frame">
        <div className="hero__zoom">
          <div className="hero__layer" style={{ zIndex: 2 }}>
            <img
              src={`/images/${heroSlides[0].src}-1440.webp`}
              srcSet={srcset(heroSlides[0].src)}
              sizes="100vw"
              alt={heroSlides[0].alt}
              style={{ objectPosition: heroSlides[0].pos }}
              fetchPriority="high"
            />
          </div>
          <div className="hero__layer" style={{ zIndex: 1, opacity: 0 }}>
            {/* No src until the first change, so slide 2 doesn't download with the page. */}
            <img sizes="100vw" alt="" decoding="async" />
          </div>
        </div>
      </div>
      <div className="hero__shade" />
      <div className="hero__content">
        <h1>Alchemy Yoga &amp; Meditation Center</h1>
        <p className="hero__lead" data-reveal>
          Traditional tantra and hatha yoga in Ubud and Uluwatu, shared in a way that is accessible and relevant to the modern practitioner.
        </p>
        <div className="hero__ctas" data-reveal>
          <button type="button" className="btn btn--copper" onClick={() => openSchedule('classes', 'ubud')}>Book a class</button>
          <a className="btn btn--ghost-light" href="#trainings">Explore trainings</a>
        </div>
      </div>
      <div className="hero__bar" data-reveal>
        <span><strong>Ubud</strong>{contact.locations.ubud.short}</span>
        <span className="sep" aria-hidden="true" />
        <span><strong>Uluwatu</strong>{contact.locations.uluwatu.short}</span>
        <span className="hero__seals">
          <span>Registered Yoga Alliance school</span>
          <span className="seal" style={mask('seal-rys200')} role="img" aria-label="RYS 200" />
          <span className="seal" style={mask('seal-rys300')} role="img" aria-label="RYS 300" />
        </span>
      </div>
    </section>
  );
}
