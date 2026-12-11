'use client';
import { useEffect, useState } from 'react';
import { nav } from '@/lib/content';
import { openSchedule } from './ui';

export default function Header() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('');

  useEffect(() => {
    const hero = document.getElementById('home');
    const footer = document.querySelector('.footer');
    const headerH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 84;
    const onScroll = () => {
      const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
      setSolid(heroBottom <= headerH() + 1);
      if (footer) setHidden(footer.getBoundingClientRect().top < window.innerHeight - 1);
      let cur = '';
      for (const n of nav) {
        const s = document.getElementById(n.id);
        if (s && s.getBoundingClientRect().top <= headerH() + 2) cur = n.id;
      }
      setCurrent(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      <header className={`header${solid ? ' is-solid' : ''}${hidden && !open ? ' is-hidden' : ''}`}>
        <a className="brand" href="#home" aria-label="Alchemy Yoga & Meditation Center, back to top">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__word" aria-hidden="true" />
        </a>
        <nav className="nav" aria-label="Main">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} aria-current={current === n.id ? 'true' : undefined}>{n.label}</a>
          ))}
          <button type="button" className="btn btn--copper btn--sm header__cta" onClick={() => openSchedule('classes', 'ubud')}>Book a class</button>
        </nav>
        <button type="button" className="burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><span /></button>
      </header>
      {open && (
        <div className="mobile-nav" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="mobile-nav__top">
            <span className="brand"><span className="brand__mark" aria-hidden="true" /><span className="brand__word" aria-hidden="true" /></span>
            <button type="button" className="close-x" aria-label="Close menu" onClick={() => setOpen(false)} />
          </div>
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={() => setOpen(false)}>{n.label}</a>
          ))}
          <button type="button" className="btn btn--copper" onClick={() => { setOpen(false); openSchedule('classes', 'ubud'); }}>Book a class</button>
        </div>
      )}
    </>
  );
}
