// Shared motion for every page (docs/DESIGN.md#motion): one requestAnimationFrame
// loop for scroll and pointer, reveals, floating header, progress bar, page wipe,
// custom cursor, card tilt and magnetic buttons. Animates only transform, opacity,
// color and shadows. With `prefers-reduced-motion` the page is "static": everything
// shows at once and nothing follows the pointer.

import { atomOffset, parseMs, revealSettleMs, staggerDelay } from '../lib/motion-math';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(pointer: fine)');

export const isStatic = () => reduce.matches;
if (isStatic()) root.classList.add('static');

// ---------------------------------------------------------------------------
// One frame loop
// ---------------------------------------------------------------------------

type FrameFn = (t: number) => void;
const frameFns = new Set<FrameFn>();
let running = false;

function loop(t: number) {
  for (const fn of frameFns) fn(t);
  if (frameFns.size) requestAnimationFrame(loop);
  else running = false;
}

/** Runs `fn` every frame until the returned function is called. Never in static mode. */
export function onFrame(fn: FrameFn): () => void {
  if (isStatic()) return () => {};
  frameFns.add(fn);
  if (!running) {
    running = true;
    requestAnimationFrame(loop);
  }
  return () => frameFns.delete(fn);
}

/** Pointer position in viewport pixels; -1 until the pointer moves. */
export const pointer = { x: -1, y: -1 };
addEventListener(
  'pointermove',
  (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (e.pointerType === 'mouse') root.setAttribute('data-pointer', '');
  },
  { passive: true },
);

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------------------
// Layout measuring: effects cache positions and re-measure here, never per frame
// ---------------------------------------------------------------------------

const layoutFns = new Set<() => void>();
let scrolledAt = -Infinity;

/** Runs `fn` when layout may have changed: resize, load, fonts, reveal settle, scroll settle. */
export function onLayout(fn: () => void): () => void {
  layoutFns.add(fn);
  return () => layoutFns.delete(fn);
}

export function emitLayout() {
  for (const fn of layoutFns) fn();
}

/** True while the page is scrolling (cached positions are stale until it settles). */
export const isScrolling = () => performance.now() - scrolledAt < 160;

{
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;
  let scrollTimer: ReturnType<typeof setTimeout> | undefined;
  addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(emitLayout, 100);
    },
    { passive: true },
  );
  addEventListener(
    'scroll',
    () => {
      scrolledAt = performance.now();
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(emitLayout, 180);
    },
    { passive: true },
  );
  addEventListener('load', emitLayout);
  document.fonts?.ready.then(emitLayout);
}

// ---------------------------------------------------------------------------
// Reveals (each plays once)
// ---------------------------------------------------------------------------

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+';

/** Resolves an element's text from random glyphs (decorative labels only). */
export function scramble(el: HTMLElement, duration = 450) {
  const final = el.dataset.text ?? el.textContent ?? '';
  el.dataset.text = final;
  if (isStatic()) return;
  const start = performance.now();
  const stop = onFrame((t) => {
    const k = Math.min(1, (t - start) / duration);
    const shown = Math.floor(final.length * k);
    el.textContent =
      final.slice(0, shown) +
      [...final.slice(shown)]
        .map((c) => (c === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
        .join('');
    if (k === 1) {
      el.textContent = final;
      stop();
    }
  });
}

let revealer: IntersectionObserver | undefined;

/** Longest reveal transition (duration-slower, 1300ms) plus a margin. */
const SETTLE_TAIL = 1400;

/** Delays come from the markup once: data-d (ms) and data-step (ms per unit) become CSS properties. */
function setDelays() {
  for (const el of document.querySelectorAll<HTMLElement>('[data-d]')) {
    el.style.setProperty('--rv-delay', `${parseMs(el.dataset.d)}ms`);
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-step]')) {
    el.style.setProperty('--rv-step', `${parseMs(el.dataset.step, 40)}ms`);
  }
}

/** The data-stagger parent this element belongs to (not through another reveal). */
function staggerGroup(el: HTMLElement): HTMLElement | null {
  const parent = el.parentElement?.closest<HTMLElement>('[data-reveal], [data-stagger]');
  return parent?.hasAttribute('data-stagger') ? parent : null;
}

function play(el: HTMLElement) {
  el.setAttribute('data-in', '');
  const delay = parseMs(el.style.getPropertyValue('--rv-delay').replace('ms', ''));
  const kind = el.dataset.reveal;
  if (kind === 'scramble') setTimeout(() => scramble(el), delay);
  const units = kind === 'chars' ? el.querySelectorAll('.ch').length : 0;
  const step = parseMs(el.dataset.step, 40);
  // Once its transitions are done the delay goes (CSS) and effects may measure it.
  setTimeout(
    () => {
      el.setAttribute('data-settled', '');
      emitLayout();
    },
    revealSettleMs(delay, units, step, SETTLE_TAIL),
  );
}

/** Plays revealed elements; stagger groups rank by document order within the batch. */
function playBatch(els: HTMLElement[]) {
  const groups = new Map<HTMLElement, HTMLElement[]>();
  for (const el of els) {
    const group = staggerGroup(el);
    if (group) groups.set(group, [...(groups.get(group) ?? []), el]);
  }
  for (const [group, items] of groups) {
    items.sort((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
    const step = parseMs(group.dataset.stagger, 80);
    items.forEach((el, rank) =>
      el.style.setProperty('--rv-delay', `${staggerDelay(rank, step, parseMs(el.dataset.d))}ms`),
    );
  }
  for (const el of els) play(el);
}

/** On Home the loader covers the first screen: reveals wait until it lifts (data-ready). */
const loaderShowing = () => root.hasAttribute('data-loading') && !root.hasAttribute('data-ready');

/** Plays the reveal of an element added after load (e.g. into rendered Markdown). */
export function observeReveal(el: HTMLElement) {
  if (revealer) revealer.observe(el);
  else el.setAttribute('data-in', '');
}

function initReveals() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (isStatic() || !('IntersectionObserver' in window)) {
    els.forEach((el) => {
      el.setAttribute('data-in', '');
      el.setAttribute('data-settled', '');
    });
    return;
  }
  setDelays();
  let waiting: HTMLElement[] = [];
  const flush = () => {
    const batch = waiting;
    waiting = [];
    if (batch.length) playBatch(batch);
  };
  const lifted = new MutationObserver(() => {
    if (loaderShowing()) return;
    lifted.disconnect();
    flush();
  });
  lifted.observe(root, { attributes: true, attributeFilter: ['data-ready', 'data-loading'] });
  // Safety: never keep the page hidden if the loader's script fails.
  setTimeout(() => {
    if (loaderShowing()) root.setAttribute('data-ready', '');
  }, 7000);

  const io = (revealer = new IntersectionObserver(
    (entries) => {
      const batch: HTMLElement[] = [];
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        batch.push(entry.target as HTMLElement);
        io.unobserve(entry.target);
      }
      if (!batch.length) return;
      if (loaderShowing()) waiting.push(...batch);
      else playBatch(batch);
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  ));
  els.forEach((el) => io.observe(el));
}

// ---------------------------------------------------------------------------
// Header (over the hero → floating) and progress bar
// ---------------------------------------------------------------------------

function initHeader() {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const bar = document.querySelector<HTMLElement>('[data-progress]');
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  let floatAt = 0;
  let maxScroll = 1;
  const measure = () => {
    floatAt = hero ? hero.offsetTop + hero.offsetHeight - 80 : 80;
    maxScroll = Math.max(1, root.scrollHeight - innerHeight);
  };
  measure();
  addEventListener('resize', measure, { passive: true });
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);

  const update = () => header?.toggleAttribute('data-floating', scrollY > floatAt);
  addEventListener('scroll', update, { passive: true });
  update();

  if (!bar) return;
  // Reduced motion: the bar still shows where you are, without easing.
  if (isStatic()) {
    const set = () => (bar.style.transform = `scaleX(${(scrollY / maxScroll).toFixed(4)})`);
    addEventListener('scroll', set, { passive: true });
    set();
    return;
  }
  let shown = scrollY / maxScroll;
  onFrame(() => {
    shown = lerp(shown, scrollY / maxScroll, 0.12);
    bar.style.transform = `scaleX(${shown.toFixed(4)})`;
  });
}

// ---------------------------------------------------------------------------
// Page wipe between internal pages
// ---------------------------------------------------------------------------

const WIPE_KEY = 'dsc-wipe';

function initWipe() {
  const wipe = document.querySelector<HTMLElement>('[data-wipe]');
  if (!wipe) return;
  const text = wipe.querySelector<HTMLElement>('[data-wipe-label]');

  // Arriving through a wipe: start covered, then lift.
  let arriving = false;
  try {
    arriving = sessionStorage.getItem(WIPE_KEY) === '1';
    sessionStorage.removeItem(WIPE_KEY);
  } catch {
    /* storage blocked: no exit wipe */
  }
  if (arriving && !isStatic()) {
    wipe.setAttribute('data-state', 'covering');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => wipe.setAttribute('data-state', 'leaving')),
    );
  }
  addEventListener('pageshow', (e) => {
    if (e.persisted) wipe.removeAttribute('data-state');
  });

  if (isStatic()) return;
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
    if (!link || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    if (url.pathname.startsWith('/admin')) return;
    e.preventDefault();
    if (text) text.textContent = `Opening ${link.dataset.label ?? link.textContent?.trim() ?? ''}`;
    wipe.setAttribute('data-state', 'entering');
    try {
      sessionStorage.setItem(WIPE_KEY, '1');
    } catch {
      /* ignore */
    }
    setTimeout(() => location.assign(url.href), 760);
  });
}

// ---------------------------------------------------------------------------
// Cursor, ambient spotlight, tilt, magnet (fine pointers only)
// ---------------------------------------------------------------------------

let cursorOverride: ((text: string | null) => void) | null = null;

/** Big labelled cursor over something that isn't an element (a canvas node); null resets. */
export function setCursor(text: string | null) {
  cursorOverride?.(text);
}

function initPointerEffects() {
  if (isStatic() || !finePointer.matches) return;
  const ring = document.querySelector<HTMLElement>('[data-cursor-ring]');
  const dot = document.querySelector<HTMLElement>('[data-cursor-dot]');
  const label = ring?.querySelector<HTMLElement>('[data-cursor-label]');
  cursorOverride = (text) => {
    ring?.toggleAttribute('data-big', text !== null);
    if (label) label.textContent = text ?? '';
  };
  if (ring && dot) root.classList.add('has-cursor');

  let rx = innerWidth / 2;
  let ry = innerHeight / 2;
  onFrame(() => {
    if (pointer.x < 0) return;
    rx = lerp(rx, pointer.x, 0.2);
    ry = lerp(ry, pointer.y, 0.2);
    if (ring) ring.style.transform = `translate(${rx}px, ${ry}px)`;
    if (dot) dot.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`;
    root.style.setProperty('--spot-x', `${pointer.x}px`);
    root.style.setProperty('--spot-y', `${pointer.y}px`);
  });

  document.addEventListener('pointerover', (e) => {
    const target = (e.target as Element).closest?.(
      'a, button, [data-cursor]',
    ) as HTMLElement | null;
    ring?.toggleAttribute('data-big', !!target);
    if (label) label.textContent = target?.dataset.cursor ?? '';
  });
  document.documentElement.addEventListener('pointerleave', () => {
    ring?.removeAttribute('data-big');
    root.removeAttribute('data-pointer');
  });

  for (const card of document.querySelectorAll<HTMLElement>('.tilt')) {
    // ±3° by default; data-tilt="7" gives a stronger card (Home numbers, event cards).
    const deg = (Number(card.dataset.tilt) || 3) * 2;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', `${((x - 0.5) * deg).toFixed(2)}deg`);
      card.style.setProperty('--rx', `${((0.5 - y) * deg).toFixed(2)}deg`);
      card.style.setProperty('--gx', `${x * 100}%`);
      card.style.setProperty('--gy', `${y * 100}%`);
      card.style.setProperty('--glare', '1');
    });
    card.addEventListener('pointerleave', () => {
      for (const p of ['--rx', '--ry', '--glare']) card.style.removeProperty(p);
    });
  }

  // Magnets: centers are measured on load, resize, font load and scroll settle, as
  // page coordinates (viewport ones inside the fixed header); a frame is arithmetic.
  const magnets = [...document.querySelectorAll<HTMLElement>('.magnet')].map((el) => ({
    el,
    fixed: !!el.closest('[data-site-header]'),
    cx: 0,
    cy: 0,
    // Offset currently applied, taken out of the measured center.
    ox: 0,
    oy: 0,
  }));
  if (magnets.length) {
    const measure = () => {
      for (const m of magnets) {
        const r = m.el.getBoundingClientRect();
        m.cx = r.left + r.width / 2 - m.ox + (m.fixed ? 0 : scrollX);
        m.cy = r.top + r.height / 2 - m.oy + (m.fixed ? 0 : scrollY);
      }
    };
    measure();
    onLayout(measure);
    onFrame(() => {
      for (const m of magnets) {
        const dx = pointer.x - (m.cx - (m.fixed ? 0 : scrollX));
        const dy = pointer.y - (m.cy - (m.fixed ? 0 : scrollY));
        const near = pointer.x >= 0 && Math.hypot(dx, dy) < 140;
        const ox = near ? Math.round(dx * 0.32) : 0;
        const oy = near ? Math.round(dy * 0.32) : 0;
        if (ox === m.ox && oy === m.oy) continue;
        m.ox = ox;
        m.oy = oy;
        m.el.style.setProperty('--mx', `${ox}px`);
        m.el.style.setProperty('--my', `${oy}px`);
      }
    });
  }
}

// ---------------------------------------------------------------------------
// Ambient atom: drifts with the pointer and rises slower than the page
// ---------------------------------------------------------------------------

function initAtomDrift() {
  const atom = document.querySelector<HTMLElement>('[data-atom-drift]');
  if (!atom || isStatic()) return;
  let w = innerWidth;
  let h = innerHeight;
  addEventListener(
    'resize',
    () => {
      w = innerWidth;
      h = innerHeight;
    },
    { passive: true },
  );
  // The pointer part eases; the scroll part follows the page directly.
  let sx = 0;
  let sy = 0;
  let last = '';
  onFrame(() => {
    const nx = pointer.x < 0 ? 0.5 : pointer.x / w;
    const ny = pointer.y < 0 ? 0.5 : pointer.y / h;
    const target = atomOffset(nx, ny, 0);
    sx = lerp(sx, target.x, 0.06);
    sy = lerp(sy, target.y, 0.06);
    const value = `translate(${sx.toFixed(1)}px, ${(sy + atomOffset(0.5, 0.5, scrollY).y).toFixed(1)}px)`;
    if (value === last) return;
    last = value;
    atom.style.transform = value;
  });
}

function initNavScramble() {
  if (isStatic()) return;
  for (const el of document.querySelectorAll<HTMLElement>('[data-scramble-hover]')) {
    const text = el.querySelector<HTMLElement>('[data-scramble-text]') ?? el;
    // A second trigger within the scramble is ignored.
    let last = -Infinity;
    const run = () => {
      if (performance.now() - last < 500) return;
      last = performance.now();
      scramble(text);
    };
    el.addEventListener('pointerenter', run);
    // On focus only where the scrambled copy is hidden from screen readers, so the
    // link's name is never read mid-scramble (nav links scramble on hover only).
    if (text.closest('[aria-hidden="true"]')) el.addEventListener('focus', run);
  }
}

root.classList.add('js');
initReveals();
initHeader();
initWipe();
initPointerEffects();
initAtomDrift();
initNavScramble();
