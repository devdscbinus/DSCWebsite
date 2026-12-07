// Home (Show level) scenes, on top of the shared loop in motion.ts: loader, hero
// letters, cycling lines, count-up, pinned scenes (statement, events, JOIN), section
// dots and Dabby's journey. Layout is measured on load, resize and font load only;
// each frame is arithmetic plus transform/opacity writes. The math lives in
// src/lib/home.ts (unit-tested). Reduced motion ("static"): no loader, no pins, no
// counting, no flight; everything shows at once.
import { isStatic, onFrame, pointer, scramble } from './motion';
import {
  clamp,
  dabbyLeg,
  eventsLetterOffset,
  lerp,
  marqueeAdvance,
  marqueeDirection,
  pinProgress,
  trackPosition,
  trackStopProgress,
  wordOpacity,
} from '../lib/home';
import { auraIntensity, burstParticles, decayBoost, trailOpacity } from '../lib/dabby';
import type { Waypoint } from '../components/home/HomeDabby.astro';

const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];
// Dabby flies only where the edges have room for him beside the content.
const wide = matchMedia('(min-width: 1280px)');
// Pinned scenes need a screen tall enough for their controls (not a landscape phone).
const tall = matchMedia('(min-height: 520px)');
const pinsOn = () => !isStatic() && tall.matches;

/** html.pins switches the pinned scenes' CSS on (tall sticky sections). */
function setPins() {
  root.classList.toggle('pins', pinsOn());
  measure();
}

// ---------------------------------------------------------------------------
// Layout, measured outside the frame loop
// ---------------------------------------------------------------------------

interface Box {
  top: number;
  height: number;
}

const layout = {
  vh: innerHeight,
  vw: innerWidth,
  pins: new Map<string, Box>(),
  sections: [] as { key: string; top: number }[],
  letters: [] as { el: HTMLElement; x: number; y: number }[],
  cardShifts: [] as number[],
  marquee: null as { top: number; height: number; half: number } | null,
};

function measure() {
  const y = scrollY;
  layout.vh = innerHeight;
  layout.vw = innerWidth;
  for (const el of $$('[data-pin]')) {
    const r = el.getBoundingClientRect();
    layout.pins.set(el.dataset.pin!, { top: r.top + y, height: el.offsetHeight });
  }
  layout.sections = $$('[data-section]').map((el) => ({
    key: el.id,
    top: el.getBoundingClientRect().top + y,
  }));
  layout.letters = $$('[data-letters] .letter').map((el) => {
    const r = el.getBoundingClientRect();
    // Without the current transform: close enough for a pointer tilt.
    return { el, x: r.left + r.width / 2, y: r.top + y + r.height / 2 };
  });
  const marquee = $('[data-marquee]');
  const marqueeTrack = marquee?.firstElementChild as HTMLElement | null | undefined;
  layout.marquee =
    marquee && marqueeTrack
      ? {
          top: marquee.getBoundingClientRect().top + y,
          height: marquee.offsetHeight,
          half: marqueeTrack.scrollWidth / 2,
        }
      : null;
  const track = $('[data-track]');
  layout.cardShifts = $$('[data-card]').map((card, i) => {
    const shift = card.offsetLeft + card.offsetWidth / 2 - layout.vw / 2;
    return i === 0 ? Math.min(0, shift) : shift;
  });
  if (track && layout.cardShifts.length) {
    const max = Math.max(0, track.scrollWidth - layout.vw);
    layout.cardShifts = layout.cardShifts.map((s) => clamp(s, 0, max));
  }
}

// ---------------------------------------------------------------------------
// Loader (once per session; LoaderGate sets html[data-loading] in the head)
// ---------------------------------------------------------------------------

function ready() {
  root.setAttribute('data-ready', '');
  measure();
}

function runLoader() {
  const loader = $('[data-loader]');
  if (!loader || !root.hasAttribute('data-loading') || isStatic()) {
    root.removeAttribute('data-loading');
    ready();
    return;
  }
  const count = $('[data-loader-count]');
  const bar = $('[data-loader-bar]');
  // The page behind the loader can't be focused or clicked while it shows: every
  // sibling on the way up from the loader is inert.
  const behind: HTMLElement[] = [];
  for (let el: HTMLElement | null = loader; el && el !== document.body; el = el.parentElement) {
    for (const sib of el.parentElement?.children ?? []) {
      if (sib !== el && sib instanceof HTMLElement) behind.push(sib);
    }
  }
  for (const el of behind) el.inert = true;

  let done = false;
  const lift = () => {
    if (done) return;
    done = true;
    stop();
    removeEventListener('keydown', lift, true);
    removeEventListener('pointerdown', lift, true);
    try {
      sessionStorage.setItem('dsc-loader', '1');
    } catch {
      /* storage blocked */
    }
    loader.setAttribute('data-gone', '');
    for (const el of behind) el.inert = false;
    ready();
    setTimeout(() => root.removeAttribute('data-loading'), 1300);
  };
  // Any key or click skips it straight away (keyboard users reach the skip link).
  addEventListener('keydown', lift, true);
  addEventListener('pointerdown', lift, true);

  const start = performance.now();
  const stop = onFrame((t) => {
    const p = clamp((t - start) / 1900, 0, 1);
    const n = Math.round((1 - (1 - p) ** 2) * 100);
    if (count) count.textContent = String(n).padStart(3, '0');
    if (bar) bar.style.transform = `scaleX(${n / 100})`;
    if (p === 1) setTimeout(lift, 120);
  });
}

// ---------------------------------------------------------------------------
// Cycling words and count-up
// ---------------------------------------------------------------------------

function initCycles() {
  if (isStatic()) return;
  const els = $$('[data-cycle]').map((el) => ({ el, words: el.dataset.cycle!.split('|'), i: 0 }));
  setInterval(() => {
    for (const c of els) {
      const r = c.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      c.i = (c.i + 1) % c.words.length;
      c.el.dataset.text = c.words[c.i]!;
      scramble(c.el);
    }
  }, 2400);
}

function initCountUp() {
  const figures = $$('[data-count-to]');
  if (isStatic() || !figures.length) return;
  const stops = new Map<HTMLElement, () => void>();
  const run = (el: HTMLElement) => {
    stops.get(el)?.();
    const from = Number(el.dataset.countFrom);
    const to = Number(el.dataset.countTo);
    const start = performance.now();
    el.textContent = String(from);
    const stop = onFrame((t) => {
      const p = clamp((t - start) / 2000, 0, 1);
      el.textContent = String(Math.round(lerp(from, to, 1 - (1 - p) ** 4)));
      if (p === 1) {
        stop();
        stops.delete(el);
      }
    });
    stops.set(el, stop);
  };
  // Each card's button replays its own count (click, Enter or Space).
  for (const button of $$('[data-replay]')) {
    const figure = button.closest('.stat')?.querySelector<HTMLElement>('[data-count-to]');
    if (figure) button.addEventListener('click', () => run(figure));
  }
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        run(e.target as HTMLElement);
      }
    },
    { threshold: 0.4 },
  );
  for (const el of figures) {
    el.textContent = el.dataset.countFrom!;
    io.observe(el);
  }
}

// ---------------------------------------------------------------------------
// Section dots
// ---------------------------------------------------------------------------

function initDots() {
  const dots = $$<HTMLAnchorElement>('[data-dot]');
  if (!dots.length) return;
  let current = '';
  const update = () => {
    let active = layout.sections[0]?.key ?? '';
    for (const s of layout.sections) if (s.top - scrollY < layout.vh * 0.45) active = s.key;
    if (active === current) return;
    current = active;
    for (const d of dots) {
      if (d.dataset.dot === active) d.setAttribute('aria-current', 'location');
      else d.removeAttribute('aria-current');
    }
  };
  addEventListener('scroll', update, { passive: true });
  update();
  if (isStatic()) return;
  for (const d of dots) {
    d.addEventListener('click', (e) => {
      const target = layout.sections.find((s) => s.key === d.dataset.dot);
      if (!target) return;
      e.preventDefault();
      scrollTo({ top: target.top, behavior: 'smooth' });
      history.replaceState(null, '', `#${target.key}`);
    });
  }
}

// ---------------------------------------------------------------------------
// Event track buttons (jump to a card's stop in the pin)
// ---------------------------------------------------------------------------

let eventIndex = -1;
let liveTimer = 0;

function initEventControls() {
  const box = () => layout.pins.get('events');
  const count = layout.cardShifts.length || $$('[data-card]').length;
  const go = (k: number) => {
    const b = box();
    if (!b) return;
    const span = b.height - layout.vh;
    const top = b.top + span * trackStopProgress(clamp(k, 0, count - 1), count);
    scrollTo({ top, behavior: isStatic() ? 'auto' : 'smooth' });
  };
  $('[data-ev-prev]')?.addEventListener('click', () => go(eventIndex - 1));
  $('[data-ev-next]')?.addEventListener('click', () => go(eventIndex + 1));
  for (const bar of $$('[data-ev-go]')) {
    bar.addEventListener('click', () => go(Number(bar.dataset.evGo)));
  }
  // Keyboard focus on a card's controls keeps the pin in view: nothing else to do,
  // the buttons sit inside the sticky screen.
}

function setEventIndex(i: number) {
  if (i === eventIndex) return;
  eventIndex = i;
  $$('[data-card]').forEach((card, k) => card.toggleAttribute('data-on', k === i));
  $$('[data-ev-go]').forEach((bar, k) => bar.setAttribute('aria-current', String(k === i)));
  const label = $('[data-ev-index]');
  if (label) label.textContent = String(i + 1).padStart(2, '0');
  // The live region speaks once the scene settles, not for every card that passes.
  const live = $('[data-ev-live]');
  if (live) {
    clearTimeout(liveTimer);
    liveTimer = window.setTimeout(() => {
      live.textContent = `Event ${i + 1} of ${$$('[data-card]').length}`;
    }, 700);
  }
  const prev = $<HTMLButtonElement>('[data-ev-prev]');
  const next = $<HTMLButtonElement>('[data-ev-next]');
  // A step button that becomes disabled while focused hands focus to the other one.
  const hadFocus = document.activeElement;
  if (prev) prev.disabled = i <= 0;
  if (next) next.disabled = i >= $$('[data-card]').length - 1;
  if (hadFocus === prev && prev?.disabled) next?.focus();
  if (hadFocus === next && next?.disabled) prev?.focus();
}

// ---------------------------------------------------------------------------
// Alumni marquee: drifts slowly, speeds up with the scroll and runs the way you scroll
// ---------------------------------------------------------------------------

function initMarquee() {
  const marquee = $('[data-marquee]');
  const track = marquee?.firstElementChild as HTMLElement | null | undefined;
  if (!marquee || !track || isStatic()) return;
  // The CSS loop is the no-JS fallback; from here the frame loop drives the track.
  marquee.setAttribute('data-driven', '');
  let x = 0;
  let dir: 1 | -1 = -1;
  let vel = 0;
  let lastY = scrollY;
  let lastT = 0;
  let shown = '';
  onFrame((t) => {
    // Scroll velocity, smoothed, in px per 60fps frame (read every frame, so it
    // keeps up even while the marquee is out of view).
    const frames = lastT ? Math.min((t - lastT) / (1000 / 60), 4) : 1;
    lastT = t;
    const dy = scrollY - lastY;
    lastY = scrollY;
    vel = lerp(vel, dy / Math.max(frames, 0.5), 0.2);
    const box = layout.marquee;
    if (!box || box.half <= 0) return;
    // Only near the screen.
    if (scrollY + layout.vh < box.top - 200 || scrollY > box.top + box.height + 200) return;
    dir = marqueeDirection(dir, vel);
    x = marqueeAdvance(x, vel, dir, box.half, frames);
    const value = `translateX(${x.toFixed(1)}px)`;
    if (value === shown) return;
    shown = value;
    track.style.transform = value;
  });
}

// ---------------------------------------------------------------------------
// Dabby's journey
// ---------------------------------------------------------------------------

function initDabby() {
  const el = $('[data-home-dabby]');
  if (!el) return null;
  const button = el.querySelector<HTMLButtonElement>('button')!;
  const body = el.querySelector<HTMLElement>('[data-dabby-body]')!;
  const bubble = el.querySelector<HTMLElement>('[data-bubble]')!;
  const said = el.querySelector<HTMLElement>('[data-said]')!;
  const aura = el.querySelector<HTMLElement>('[data-aura]');
  const burst = el.querySelector<HTMLElement>('[data-burst]');
  const trail = $$<HTMLElement>('[data-trail] i');
  const TRAIL_LAG = 3; // frames between trail dots
  const history: { x: number; y: number }[] = [];
  let trailShown = false;
  let boost = 0;
  let auraShown = -1;
  let burstTimer = 0;
  const path: Record<string, Waypoint> = JSON.parse(el.dataset.path ?? '{}');
  const facts: string[] = JSON.parse(el.dataset.facts ?? '[]');
  let fact = 0;
  let hideTimer = 0;
  let lastPoke = -Infinity;
  let lastKey = '';

  const say = (text: string, ms = 3200) => {
    bubble.textContent = text;
    el.setAttribute('data-talking', '');
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => el.removeAttribute('data-talking'), ms);
  };

  button.addEventListener('click', () => {
    const line = facts[fact++ % facts.length] ?? '';
    say(line, 4200);
    said.textContent = line;
    lastPoke = performance.now();
    if (!isStatic()) {
      button.classList.remove('spin');
      void button.offsetWidth;
      button.classList.add('spin');
      boost = 1;
      sparkBurst();
    }
  });

  // Poke burst: ~40 DOM particles, each a CSS transform animation (no per-frame script,
  // no canvas); made on the poke and removed after they finish.
  function sparkBurst() {
    if (!burst) return;
    burst.replaceChildren();
    for (const p of burstParticles(40)) {
      const dot = document.createElement('i');
      if (p.spark) dot.className = 'spark';
      dot.style.cssText = `--dx:${p.dx}px;--dy:${p.dy}px;--sz:${p.size}px;--dl:${p.delay}ms`;
      burst.append(dot);
    }
    clearTimeout(burstTimer);
    burstTimer = window.setTimeout(() => burst.replaceChildren(), 1500);
  }

  // Aura strength follows his speed and the poke; written only when the snapped value changes.
  const setAura = (speed: number) => {
    boost = decayBoost(boost);
    const v = auraIntensity(speed, boost);
    if (aura && v !== auraShown) {
      auraShown = v;
      aura.style.setProperty('--aura', String(v));
    }
  };

  const hideTrail = () => {
    if (!trailShown) return;
    trailShown = false;
    for (const d of trail) d.style.opacity = '0';
  };

  // Corner mode: appears once the hero is scrolled past.
  const hero = $('[data-hero]');
  const corner = () => {
    if (!hero || hero.getBoundingClientRect().bottom < innerHeight * 0.6) {
      el.setAttribute('data-shown', '');
      removeEventListener('scroll', corner);
    }
  };

  const flying = () => !isStatic() && wide.matches;
  const setMode = () => {
    el.toggleAttribute('data-flying', flying());
    if (!flying()) {
      el.style.transform = '';
      body.style.transform = '';
      addEventListener('scroll', corner, { passive: true });
      corner();
    }
  };
  setMode();
  wide.addEventListener('change', setMode);

  // Flight state, smoothed toward the waypoint blend every frame.
  const f = { x: -200, y: -200, s: 1, rot: 0, placed: false };
  return (t: number, sy: number) => {
    if (!flying()) {
      // Corner mode: only the poke lifts the (lighter) aura.
      if (boost > 0 || auraShown !== -1) setAura(0);
      hideTrail();
      return;
    }
    const { vw, vh } = layout;
    const leg = dabbyLeg(sy + vh * 0.5, layout.sections);
    const a = path[leg.from];
    const b = path[leg.to] ?? a;
    if (!a || !b) return;
    let tx = lerp(a.x, b.x, leg.k) * vw + Math.sin(t / 1250) * 26 + Math.sin(t / 526) * 8;
    let ty = lerp(a.y, b.y, leg.k) * vh + Math.sin(t / 625) * 16 + Math.cos(t / 1430) * 10;
    const ts = lerp(a.s, b.s, leg.k);
    if (pointer.x >= 0) {
      const dx = pointer.x - tx;
      const dy = pointer.y - ty;
      const pull = clamp(1 - Math.hypot(dx, dy) / 600, 0, 1) * 0.22;
      tx += dx * pull;
      ty += dy * pull;
    }
    if (!f.placed) Object.assign(f, { x: tx, y: ty, s: ts, placed: true });
    const px = f.x;
    const py = f.y;
    f.x = lerp(f.x, tx, 0.045);
    f.y = lerp(f.y, ty, 0.045);
    f.s = lerp(f.s, ts, 0.05);
    f.rot = lerp(f.rot, clamp((f.x - px) * 1.6, -22, 22), 0.12);
    const w = el.offsetWidth;
    el.style.transform = `translate(${(f.x - w / 2).toFixed(1)}px, ${(f.y - w / 2).toFixed(1)}px)`;
    body.style.transform = `rotate(${f.rot.toFixed(2)}deg) scale(${f.s.toFixed(3)})`;
    el.toggleAttribute('data-right', f.x < vw * 0.45);

    const speed = Math.hypot(f.x - px, f.y - py);
    setAura(speed);
    // Trail: a few dots at his earlier positions, only while he moves fast.
    history.unshift({ x: f.x, y: f.y });
    if (history.length > trail.length * TRAIL_LAG + 1) history.pop();
    if (speed >= 3) {
      trailShown = true;
      trail.forEach((d, i) => {
        const at = history[(i + 1) * TRAIL_LAG] ?? history[history.length - 1]!;
        d.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
        d.style.opacity = String(trailOpacity(i, trail.length, speed));
      });
    } else hideTrail();

    const key = leg.k > 0.5 ? leg.to : leg.from;
    if (key !== lastKey) {
      lastKey = key;
      const line = path[key]?.line;
      if (line && root.hasAttribute('data-ready') && performance.now() - lastPoke > 2500) {
        say(line);
      }
    }
  };
}

// ---------------------------------------------------------------------------
// The frame: smoothed scroll drives the pins, the hero letters and Dabby
// ---------------------------------------------------------------------------

function initScenes() {
  const words = $$('[data-words] .w');
  const track = $('[data-track]');
  const fill = $('[data-ev-fill]');
  const joinWord = $('[data-join-word]');
  const evEls = $$('[data-ev-l]');
  const evIndex = evEls.map((el) => Number(el.dataset.evL));
  const evCount = new Set(evIndex).size;
  let lastEvP = -1;
  const dabby = initDabby();
  initEventControls();

  setEventIndex(0);
  if (isStatic()) {
    for (const w of words) w.setAttribute('data-lit', '');
    return;
  }

  let sy = scrollY;
  let lastWordP = -1;
  let resting = false;
  let mx = 0.5;
  let my = 0.5;

  onFrame((t) => {
    if (innerWidth !== layout.vw || innerHeight !== layout.vh) measure();
    const { vh, vw } = layout;
    const y = scrollY;
    sy = lerp(sy, y, 0.12);
    if (Math.abs(sy - y) < 0.1) sy = y;
    if (pointer.x >= 0) {
      mx = lerp(mx, pointer.x / vw, 0.06);
      my = lerp(my, pointer.y / vh, 0.06);
    }

    // Hero letters: tilt toward the cursor, spread and lift as the hero scrolls away.
    if (sy < vh * 1.15) {
      const hp = clamp(sy / vh, 0, 1);
      layout.letters.forEach((lt, i) => {
        const dx = pointer.x < 0 ? 0 : pointer.x - lt.x;
        const dy = pointer.x < 0 ? 0 : pointer.y - (lt.y - y);
        const pull = clamp(1 - Math.hypot(dx, dy) / 700, 0, 1);
        lt.el.style.transform =
          `translate(${(dx * 0.05 * pull).toFixed(2)}px, ${(dy * 0.05 * pull).toFixed(2)}px) ` +
          `translateX(${((i - 1) * hp * 14).toFixed(2)}vw) translateY(${(hp * -18).toFixed(2)}vh) ` +
          `rotateY(${(dx * 0.025 * pull).toFixed(2)}deg) rotateX(${(-dy * 0.025 * pull).toFixed(2)}deg) ` +
          `scale(${(1 - hp * 0.15).toFixed(3)})`;
      });
    }

    // Statement: words light up through the pin.
    if (!pinsOn()) {
      // Short screen: no pins, so the scenes rest in their finished state.
      if (!resting) {
        resting = true;
        lastWordP = -1;
        for (const w of words) w.setAttribute('data-lit', '');
        track?.style.removeProperty('--shift');
        joinWord?.style.removeProperty('transform');
        fill?.style.removeProperty('--fill');
        lastEvP = -1;
        for (const el of evEls) el.style.removeProperty('transform');
      }
      dabby?.(t, sy);
      return;
    }

    resting = false;
    const statement = layout.pins.get('statement');
    if (statement && words.length) {
      const p = pinProgress(sy, statement, vh);
      if (Math.abs(p - lastWordP) > 0.0005) {
        lastWordP = p;
        words.forEach((w, i) => {
          const o = wordOpacity(p, i, words.length);
          w.style.setProperty('--o', String(o));
          w.toggleAttribute('data-lit', o > 0.98);
        });
      }
    }

    // Events: the track slides and stops; EVENTS fills and widens (each letter moves out
    // from the centre by transform; letter-spacing is never animated).
    const events = layout.pins.get('events');
    if (events && track) {
      const p = pinProgress(sy, events, vh);
      const { shift, index } = trackPosition(p, layout.cardShifts);
      track.style.setProperty('--shift', String(shift));
      setEventIndex(index);
      if (fill) fill.style.setProperty('--fill', (0.15 + p * 0.85).toFixed(3));
      if (Math.abs(p - lastEvP) > 0.0005) {
        lastEvP = p;
        evEls.forEach((el, k) => {
          const off = eventsLetterOffset(evIndex[k]!, evCount, p);
          el.style.transform = off ? `translateX(${off}em)` : '';
        });
      }
    }

    // JOIN scales up and drifts a little with the cursor.
    const join = layout.pins.get('join');
    if (join && joinWord && sy + vh > join.top) {
      const p = pinProgress(sy, join, vh);
      joinWord.style.transform = `scale(${(0.35 + p * 0.85).toFixed(3)}) translate(${((mx - 0.5) * 30).toFixed(1)}px, ${((my - 0.5) * 20).toFixed(1)}px)`;
    }

    dabby?.(t, sy);
  });
}

// ---------------------------------------------------------------------------

setPins();
tall.addEventListener('change', setPins);
addEventListener('resize', measure, { passive: true });
addEventListener('load', measure);
document.fonts?.ready.then(measure);
if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);

runLoader();
initCycles();
initCountUp();
initMarquee();
initDots();
initScenes();
