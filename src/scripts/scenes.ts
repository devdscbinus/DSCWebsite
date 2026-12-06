// Browse-page scenes on the shared loop in motion.ts (/about and /join): one pinned
// scene per page whose words light up (`[data-pin] [data-words] .w`) or whose word
// scales up (`[data-pin] [data-scale-word]`), plus cycling lines (`[data-cycle]`).
// Same rules as Home (src/scripts/home.ts): layout measured outside the frame,
// transform/opacity writes only, `html.pins` only on screens ≥ 520px tall and
// without reduced motion. Static: no pin, every word lit, no cycling.
import { isStatic, onFrame, scramble } from './motion';
import { lerp, pinProgress, wordOpacity } from '../lib/home';

const root = document.documentElement;
const $$ = (sel: string, el: ParentNode = document) => [...el.querySelectorAll<HTMLElement>(sel)];
const tall = matchMedia('(min-height: 520px)');
const pinsOn = () => !isStatic() && tall.matches;

interface Scene {
  el: HTMLElement;
  top: number;
  height: number;
  words: HTMLElement[];
  word: HTMLElement | null;
  last: number;
}

const scenes: Scene[] = $$('[data-pin]').map((el) => ({
  el,
  top: 0,
  height: 0,
  words: $$('[data-words] .w', el),
  word: el.querySelector<HTMLElement>('[data-scale-word]'),
  last: -1,
}));

let vh = innerHeight;

function measure() {
  vh = innerHeight;
  for (const s of scenes) {
    s.top = s.el.getBoundingClientRect().top + scrollY;
    s.height = s.el.offsetHeight;
  }
}

/** Finished state: every word lit, the word at full size. */
function rest() {
  for (const s of scenes) {
    s.last = -1;
    for (const w of s.words) {
      w.style.removeProperty('--o');
      w.setAttribute('data-lit', '');
    }
    s.word?.style.removeProperty('transform');
  }
}

function setPins() {
  root.classList.toggle('pins', pinsOn());
  if (!pinsOn()) rest();
  measure();
}

function initCycles() {
  const els = $$('[data-cycle]').map((el) => ({ el, words: el.dataset.cycle!.split('|'), i: 0 }));
  if (!els.length) return;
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

if (scenes.length) {
  setPins();
  tall.addEventListener('change', setPins);
  addEventListener('resize', measure, { passive: true });
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);

  if (!isStatic()) {
    let sy = scrollY;
    onFrame(() => {
      if (!pinsOn()) return;
      if (innerHeight !== vh) measure();
      const y = scrollY;
      sy = lerp(sy, y, 0.12);
      if (Math.abs(sy - y) < 0.1) sy = y;
      for (const s of scenes) {
        if (sy + vh < s.top || sy > s.top + s.height) continue;
        const p = pinProgress(sy, s, vh);
        if (Math.abs(p - s.last) < 0.0005) continue;
        s.last = p;
        s.words.forEach((w, i) => {
          const o = wordOpacity(p, i, s.words.length);
          w.style.setProperty('--o', String(o));
          w.toggleAttribute('data-lit', o > 0.98);
        });
        if (s.word) s.word.style.transform = `scale(${(0.35 + p * 0.85).toFixed(3)})`;
      }
    });
  }
}

if (!isStatic()) initCycles();
