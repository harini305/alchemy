'use client';
import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Photos that rise into view like the sun over the horizon: a clip wipe from the bottom
// edge while the photo settles from a slight zoom. The clip runs on the <img> itself, so
// shaped frames (shell domes, arches, circles) keep their own shape the whole time.
const IMG_SEL = [
  '.trio__main > .layer:first-child img', '.trio__side img', '.trio__circle img',
  '.dial__photo .layer:first-child img', '.tcard__photo img', '.stack__card img',
  '.loc__photo img', '.tcardp .flip__front img',
].join(', ');

// Headings rise word by word out of a mask. Static headings only (React never re-renders them).
const HEAD_SEL = 'main h1, main section h2';

function splitWords(h) {
  if (h.classList.contains('is-split')) return h.querySelectorAll('.w__in');
  const text = h.textContent.trim();
  h.textContent = '';
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = text;
  h.append(sr);
  text.split(/\s+/).forEach((word, i) => {
    if (i) h.append(' ');
    const w = document.createElement('span');
    w.className = 'w';
    w.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.className = 'w__in';
    inner.textContent = word;
    w.append(inner);
    h.append(w);
  });
  h.classList.add('is-split');
  return h.querySelectorAll('.w__in');
}

// One trigger per element; elements that enter in the same frame play in DOM order with a small stagger.
function staggered(els, start, gap, play) {
  let queue = [];
  let raf = 0;
  const flush = () => {
    raf = 0;
    queue.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    // Items already scrolled past (a nav jump) show at once; on-screen items stagger, capped so none waits long.
    let n = 0;
    queue.forEach((el) => {
      if (el.getBoundingClientRect().bottom <= 0) return play(el);
      const delay = Math.min(n++, 5) * gap;
      delay ? setTimeout(() => play(el), delay) : play(el);
    });
    queue = [];
  };
  return els.map((el) =>
    ScrollTrigger.create({
      trigger: el, start, once: true,
      onEnter: () => { queue.push(el); if (!raf) raf = requestAnimationFrame(flush); },
    })
  );
}

export default function Motion() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!location.hash) window.scrollTo(0, 0);

    const html = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = [...document.querySelectorAll('[data-reveal]')];
    if (reduce) {
      html.classList.remove('motion');
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    html.classList.add('motion');

    // Everything that reveals registers a play() here, so the failsafe can finish it.
    const reveals = new Map();
    const played = new WeakSet();
    const play = (el) => { if (played.has(el)) return; played.add(el); reveals.get(el)?.(); };

    // 1. Text blocks: fade and rise (CSS transition), staggered per batch.
    items.forEach((el) => reveals.set(el, () => el.classList.add('is-in')));
    const triggers = staggered(items, 'top 92%', 90, play);

    // 2. Headings: words rise from a mask.
    const heads = gsap.utils.toArray(HEAD_SEL);
    heads.forEach((h) => {
      const words = splitWords(h);
      gsap.set(words, { yPercent: 115 });
      reveals.set(h, () => gsap.to(words, { yPercent: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, delay: h.tagName === 'H1' ? 0.15 : 0 }));
    });
    const headTriggers = heads.map((h) => ScrollTrigger.create({ trigger: h, start: 'top 90%', once: true, onEnter: () => play(h) }));

    // 3. Photos: rise from the bottom edge, settling from a 1.15 zoom.
    const imgs = gsap.utils.toArray(IMG_SEL);
    imgs.forEach((im) => {
      gsap.set(im, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15, transition: 'none' });
      reveals.set(im, async () => {
        // Wait for the photo itself (lazy images may still be loading), but never more than 0.6s.
        if (!im.complete && im.decode) await Promise.race([im.decode().catch(() => {}), new Promise((r) => setTimeout(r, 600))]);
        gsap.timeline({ onComplete: () => gsap.set(im, { clearProps: 'clipPath,scale,transform,transition' }) })
          .to(im, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.out' }, 0)
          .to(im, { scale: 1, duration: 1.5, ease: 'power2.out' }, 0);
      });
    });
    const imgTriggers = staggered(imgs, 'top 90%', 110, play);

    // Draw the horizon lines once their heading is in view.
    const lines = gsap.utils.toArray('[data-horizon] line');
    lines.forEach((l) => { const len = l.getTotalLength(); gsap.set(l, { strokeDasharray: len, strokeDashoffset: len }); });
    const lineTriggers = gsap.utils.toArray('[data-horizon]').map((svg) =>
      ScrollTrigger.create({
        trigger: svg, start: 'top 92%', once: true,
        onEnter: () => gsap.to(svg.querySelectorAll('line'), { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out', stagger: 0.12 }),
      })
    );

    // Failsafe: anything on screen that has not revealed shortly after load or a scroll is played now.
    const failsafe = () => {
      reveals.forEach((_, el) => {
        if (played.has(el) || !el.isConnected) return;
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) play(el);
      });
    };
    const t = setTimeout(failsafe, 2000);
    let idle;
    const onScroll = () => { clearTimeout(idle); idle = setTimeout(failsafe, 900); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(t); clearTimeout(idle);
      window.removeEventListener('scroll', onScroll);
      [...triggers, ...headTriggers, ...imgTriggers, ...lineTriggers].forEach((s) => s.kill());
    };
  }, []);
  return null;
}
