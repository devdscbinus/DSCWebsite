// Event pages in the browser: running "Registration closes" chips, the Registration
// CTA closing at its deadline, and countdowns. Everything is rendered at build time
// first, so without JS the page still shows the state of the last daily rebuild.
// With reduced motion the numbers update once a minute instead of every second.
import { countdownParts, registrationChip } from '../lib/events';
import { isStatic } from './motion';

const pad = (n: number) => String(n).padStart(2, '0');
const at = (el: HTMLElement, key: string) => new Date(el.dataset[key] ?? '');

function tick() {
  const now = new Date();

  document.querySelectorAll<HTMLElement>('[data-reg-chip]').forEach((chip) => {
    const text = registrationChip(at(chip, 'deadline'), now);
    const label = chip.querySelector<HTMLElement>('[data-reg-chip-text]')!;
    if (label.textContent !== text) label.textContent = text;
    chip.classList.toggle('closed', text === 'Registration closed');
  });

  document.querySelectorAll<HTMLElement>('[data-registration]').forEach((reg) => {
    const closed = at(reg, 'deadline').getTime() < now.getTime();
    // The sidebar has only the open part; the chip already says "Registration closed".
    const openPart = reg.querySelector<HTMLElement>('[data-reg-open]');
    const closedPart = reg.querySelector<HTMLElement>('[data-reg-closed]');
    if (openPart) openPart.hidden = closed;
    if (closedPart) closedPart.hidden = !closed;
  });

  document.querySelectorAll<HTMLElement>('[data-countdown]').forEach((box) => {
    const p = countdownParts(at(box, 'target'), now);
    const units = box.querySelector<HTMLElement>('ol')!;
    const sr = box.querySelector<HTMLElement>('[data-countdown-sr]')!;
    if (p.done) {
      units.hidden = true;
      const heading = document.getElementById(box.dataset.heading ?? '');
      if (heading) heading.textContent = box.dataset.doneText ?? '';
      sr.textContent = box.dataset.doneText ?? '';
      return;
    }
    for (const key of ['days', 'hours', 'minutes', 'seconds'] as const) {
      const el = box.querySelector<HTMLElement>(`[data-unit="${key}"]`)!;
      const value = pad(p[key]);
      if (el.textContent !== value) el.textContent = value;
    }
    const sentence = `${p.days} days, ${p.hours} hours and ${p.minutes} minutes left.`;
    if (sr.textContent !== sentence) sr.textContent = sentence;
  });
}

if (document.querySelector('[data-reg-chip], [data-registration], [data-countdown]')) {
  tick();
  setInterval(tick, isStatic() ? 60_000 : 1000);
}
