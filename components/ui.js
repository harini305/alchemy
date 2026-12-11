'use client';

export const img = (name) => `/images/${name}.webp`;
export const mask = (name) => ({ '--m': `url(/images/${name}.png)` });

export function openSchedule(tab = 'classes', loc = 'ubud') {
  window.dispatchEvent(new CustomEvent('aymc:schedule', { detail: { tab, loc } }));
}
export function enquire(topic, loc) {
  window.dispatchEvent(new CustomEvent('aymc:enquire', { detail: { topic, loc } }));
  const el = document.getElementById('visit');
  if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
export function openCall() {
  window.dispatchEvent(new CustomEvent('aymc:call'));
}
export function openVideo(id) {
  window.dispatchEvent(new CustomEvent('aymc:video', { detail: { id } }));
}

// The logo's three horizon lines, drawn beside section headings.
export function Horizon() {
  return (
    <svg className="horizon" viewBox="0 0 46 14" aria-hidden="true" data-horizon>
      <line x1="6" y1="2" x2="46" y2="2" />
      <line x1="0" y1="7" x2="46" y2="7" />
      <line x1="6" y1="12" x2="46" y2="12" />
    </svg>
  );
}

// Tap-to-flip for touch; hover and focus handle the rest in CSS.
export function flipTap(e) {
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (e.target.closest('a, button')) return;
  e.currentTarget.classList.toggle('is-flipped');
}
