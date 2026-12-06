// Shared motion for every page (docs/DESIGN.md#motion): one requestAnimationFrame
// loop for scroll and pointer, reveals, floating header, progress bar, page wipe,
// custom cursor, card tilt and magnetic buttons. Animates only transform, opacity,
// color and shadows. With `prefers-reduced-motion` the page is "static": everything
// shows at once and nothing follows the pointer.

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

/** Plays the reveal of an element added after load (e.g. into rendered Markdown). */
export function observeReveal(el: HTMLElement) {
  if (revealer) revealer.observe(el);
  else el.setAttribute('data-in', '');
}

function initReveals() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (isStatic() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.setAttribute('data-in', ''));
    return;
  }
  const io = (revealer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.setAttribute('data-in', '');
        if (el.dataset.reveal === 'scramble') scramble(el);
        io.unobserve(el);
      }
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
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', `${(x - 0.5) * 6}deg`);
      card.style.setProperty('--rx', `${(0.5 - y) * 6}deg`);
      card.style.setProperty('--gx', `${x * 100}%`);
      card.style.setProperty('--gy', `${y * 100}%`);
      card.style.setProperty('--glare', '1');
    });
    card.addEventListener('pointerleave', () => {
      for (const p of ['--rx', '--ry', '--glare']) card.style.removeProperty(p);
    });
  }

  const magnets = [...document.querySelectorAll<HTMLElement>('.magnet')];
  if (magnets.length) {
    onFrame(() => {
      for (const m of magnets) {
        const r = m.getBoundingClientRect();
        const dx = pointer.x - (r.left + r.width / 2);
        const dy = pointer.y - (r.top + r.height / 2);
        const near = Math.hypot(dx, dy) < 140;
        m.style.setProperty('--mx', near ? `${dx * 0.32}px` : '0px');
        m.style.setProperty('--my', near ? `${dy * 0.32}px` : '0px');
      }
    });
  }
}

function initNavScramble() {
  if (isStatic()) return;
  for (const el of document.querySelectorAll<HTMLElement>('[data-scramble-hover]')) {
    const text = el.querySelector<HTMLElement>('[data-scramble-text]') ?? el;
    el.addEventListener('pointerenter', () => scramble(text));
  }
}

root.classList.add('js');
initReveals();
initHeader();
initWipe();
initPointerEffects();
initNavScramble();
