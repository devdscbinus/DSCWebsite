// Proximity glow (data-prox): letters near the pointer lift, grow a little and glow.
// Fine pointers only, never in static mode. Letter centers are cached (page
// coordinates) on load, resize, font load, reveal settle and scroll settle, and only
// for elements in view; a frame is arithmetic plus a style write for letters whose
// falloff changed by at least 5%. The math lives in src/lib/motion-math.ts.
import { isScrolling, isStatic, onFrame, onLayout, pointer } from './motion';
import { isHot, nearBox, proxFalloff, quantize, type Box } from '../lib/motion-math';

interface Glyph {
  el: HTMLElement;
  x: number;
  y: number;
  k: number;
}

interface Target {
  el: HTMLElement;
  glyphs: Glyph[];
  box: Box;
  visible: boolean;
  lit: boolean;
}

function init() {
  if (isStatic() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const root = document.documentElement;
  const targets: Target[] = [...document.querySelectorAll<HTMLElement>('[data-prox]')].map(
    (el) => ({
      el,
      glyphs: [...el.querySelectorAll<HTMLElement>('.ch')].map((c) => ({
        el: c,
        x: 0,
        y: 0,
        k: 0,
      })),
      box: { left: 0, top: 0, right: 0, bottom: 0 },
      visible: false,
      lit: false,
    }),
  );
  if (!targets.length) return;

  const measure = (t: Target) => {
    if (!t.visible || !t.el.hasAttribute('data-settled')) return;
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (const g of t.glyphs) {
      const r = g.el.getBoundingClientRect();
      g.x = r.left + r.width / 2 + scrollX;
      g.y = r.top + r.height / 2 + scrollY;
      left = Math.min(left, r.left + scrollX);
      top = Math.min(top, r.top + scrollY);
      right = Math.max(right, r.right + scrollX);
      bottom = Math.max(bottom, r.bottom + scrollY);
    }
    t.box = { left, top, right, bottom };
  };
  onLayout(() => targets.forEach(measure));

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const t = targets.find((x) => x.el === e.target)!;
      t.visible = e.isIntersecting;
      measure(t);
    }
  });
  for (const t of targets) io.observe(t.el);

  const set = (g: Glyph, k: number) => {
    g.k = k;
    g.el.style.setProperty('--k', String(k));
    g.el.classList.toggle('hot', isHot(k));
  };

  onFrame(() => {
    // Mouse only (data-pointer), and not while the page scrolls (positions are stale).
    const active = pointer.x >= 0 && root.hasAttribute('data-pointer') && !isScrolling();
    const px = pointer.x + scrollX;
    const py = pointer.y + scrollY;
    for (const t of targets) {
      if (!t.visible || !t.el.hasAttribute('data-settled')) continue;
      const near = active && nearBox(px, py, t.box);
      if (!near && !t.lit) continue;
      t.lit = near;
      for (const g of t.glyphs) {
        const k = near ? quantize(proxFalloff(Math.hypot(px - g.x, py - g.y))) : 0;
        if (k !== g.k) set(g, k);
      }
    }
  });
}

init();
