import { gsap } from 'gsap';

// Bamboo-rib fan reveal: the element is shown through N wedge sectors that pivot
// from one point on the frame edge and widen in a stagger until they close up,
// like the ribs of an IBUKU bamboo shell spreading from their footing.
// One conic-gradient mask; only the mask is animated (no layout, no filters).

export const supportsConicMask = () =>
  typeof CSS !== 'undefined' &&
  (CSS.supports('mask-image', 'conic-gradient(#000, #0000)') ||
    CSS.supports('-webkit-mask-image', 'conic-gradient(#000, #0000)'));

function order(n, kind) {
  const idx = [...Array(n).keys()];
  if (kind === 'rl') return idx.map((i) => n - 1 - i);
  if (kind === 'outin') return idx.map((i) => Math.min(i, n - 1 - i));
  if (kind === 'inout') return idx.map((i) => Math.floor(Math.abs(i - (n - 1) / 2)));
  return idx; // 'lr'
}

function maskString(cfg, widths) {
  const { x, y, from, span, n } = cfg;
  const w = span / n;
  const stops = [];
  for (let i = 0; i < n; i++) {
    const c = (i + 0.5) * w;
    const h = Math.min(w / 2 + 0.6, widths[i] * (w / 2 + 0.6));
    const a = Math.max(0, c - h).toFixed(3);
    const b = Math.min(span, c + h).toFixed(3);
    stops.push(`#0000 ${a}deg, #000 ${a}deg, #000 ${b}deg, #0000 ${b}deg`);
  }
  // Area outside the fan (behind the pivot) is covered once the fan is complete.
  const done = widths.every((v) => v >= 1);
  const tail = done ? '#000' : '#0000';
  return `conic-gradient(from ${from}deg at ${x}% ${y}%, ${stops.join(', ')}, ${tail} ${span}deg, ${tail} 360deg)`;
}

function apply(el, value) {
  el.style.maskImage = value;
  el.style.webkitMaskImage = value;
}

export function clearMask(el) {
  el.style.maskImage = '';
  el.style.webkitMaskImage = '';
}

/**
 * Animate a rib-fan reveal on `el` (which holds the incoming image).
 * cfg: { x, y (pivot %), from (deg), span (deg), n (ribs), order: 'lr'|'rl'|'outin'|'inout' }
 * Returns a GSAP timeline.
 */
export function ribReveal(el, cfg, { duration = 1.9, stagger = 0.07, ease = 'power2.inOut' } = {}) {
  const n = cfg.n;
  const rank = order(n, cfg.order);
  const maxRank = Math.max(...rank);
  const widths = new Array(n).fill(0);
  const easeFn = gsap.parseEase(ease);
  const per = Math.max(0.2, duration - stagger * maxRank);
  const proxy = { t: 0 };
  apply(el, maskString(cfg, widths));
  return gsap.timeline().to(proxy, {
    t: duration,
    duration,
    ease: 'none',
    onUpdate() {
      for (let i = 0; i < n; i++) {
        const local = (proxy.t - rank[i] * stagger) / per;
        widths[i] = easeFn(Math.min(1, Math.max(0, local)));
      }
      apply(el, maskString(cfg, widths));
    },
    onComplete() {
      clearMask(el);
    },
  });
}
