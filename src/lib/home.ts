// Pure logic for Home (Show level): which events to feature, the numbers section,
// pinned-scene math and Dabby's journey. No Astro imports, so node:test runs it
// directly (tests/unit/home.test.ts); pages and scripts pass plain values in.

/** A content entry with event dates and an optional cover (`CollectionEntry<'events'>` fits). */
interface Dated {
  data: { date: Date; endDate?: Date | undefined; cover?: unknown };
}

/**
 * Upcoming events (soonest first, running ones included), then past ones: those with a
 * cover photo first, newest first, and photo-less ones only to fill the remaining slots.
 */
export function pickFeaturedEvents<T extends Dated>(events: T[], now = new Date(), max = 4): T[] {
  const end = (e: T) => (e.data.endDate ?? e.data.date).getTime();
  const newest = (a: T, b: T) => b.data.date.getTime() - a.data.date.getTime();
  const upcoming = events
    .filter((e) => end(e) >= now.getTime())
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
  const past = events.filter((e) => end(e) < now.getTime());
  const withPhoto = past.filter((e) => e.data.cover).sort(newest);
  const withoutPhoto = past.filter((e) => !e.data.cover).sort(newest);
  return [...upcoming, ...withPhoto, ...withoutPhoto].slice(0, max);
}

export interface HomeStat {
  value: number;
  /** Where the count-up starts. */
  from: number;
  label: string;
}

/** The founding year counts up from this many years earlier (the year reads as a date). */
const YEAR_COUNT_FROM = 32;

/** Home's numbers, all derived from content; a count of zero is left out. */
export function homeStats(input: {
  founded: number;
  board: number;
  campuses: number;
  events: number;
}): HomeStat[] {
  const counts: HomeStat[] = [
    { value: input.events, from: 0, label: 'Events' },
    { value: input.board, from: 0, label: 'Board members' },
    { value: input.campuses, from: 0, label: 'Campuses' },
  ];
  return [
    { value: input.founded, from: input.founded - YEAR_COUNT_FROM, label: 'Founded' },
    ...counts.filter((s) => s.value > 0),
  ];
}

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const round2 = (v: number) => Math.round(v * 100) / 100;

/** How far through a pinned (sticky) section the page has scrolled: 0 → 1. */
export function pinProgress(
  scrollY: number,
  box: { top: number; height: number },
  viewportHeight: number,
): number {
  const span = box.height - viewportHeight;
  return span > 0 ? clamp((scrollY - box.top) / span, 0, 1) : 0;
}

/** The part of the pin's progress during which the event cards travel. */
const TRACK_WINDOW = { start: 0.04, end: 0.84 };
/** Within each card's stop: hold for the first 30%, ease over the next 40%, hold again. */
const STOP_HOLD = 0.3;
const STOP_EASE = 0.4;

/**
 * Sideways event track: the travel window is split into one stop per card; each card
 * holds centred, then the track eases to the next. `shifts` are the card centres
 * relative to the viewport centre (px); returns the track offset and the centred card.
 */
export function trackPosition(
  progress: number,
  shifts: number[],
): { shift: number; index: number } {
  const n = shifts.length;
  if (n < 2) return { shift: 0, index: 0 };
  const { start, end } = TRACK_WINDOW;
  const u = clamp((progress - start) / (end - start), 0, 1) * (n - 1);
  const i = Math.min(n - 2, Math.floor(u));
  const g = smoothstep(clamp((u - i - STOP_HOLD) / STOP_EASE, 0, 1));
  return { shift: round2(lerp(shifts[i]!, shifts[i + 1]!, g)), index: Math.round(i + g) };
}

/** Where the track must be scrolled to centre card `k` (inverse of `trackPosition`). */
export function trackStopProgress(k: number, count: number): number {
  if (count < 2) return 0;
  const { start, end } = TRACK_WINDOW;
  return start + (end - start) * (k / (count - 1));
}

/** Statement scene: word `i` of `n` brightens from 0.16 to 1 as the pin progresses. */
export function wordOpacity(progress: number, i: number, n: number): number {
  return Math.round(clamp(progress * n * 1.2 - i, 0.16, 1) * 1000) / 1000;
}

/** Dabby rests at a section's waypoint until 55% of the eased leg, then flies the rest. */
const DABBY_REST = 0.55;

/**
 * Dabby's journey: which two section waypoints he is between, and how far along (k).
 * `probe` is a page y (scroll + half the viewport); `stops` are section tops in page
 * order. He stays at a section's waypoint for its first half and flies to the next
 * one through the rest. A pinned section gives `hold`, the probe y where its pin ends:
 * he stays put until then, so he never crosses the pinned scene's content.
 */
export function dabbyLeg(
  probe: number,
  stops: { key: string; top: number; hold?: number | undefined }[],
): { from: string; to: string; k: number } {
  let from = stops[0]?.key ?? '';
  let to = from;
  let t = 0;
  stops.forEach((stop, i) => {
    if (probe < stop.top) return;
    const next = stops[i + 1];
    from = stop.key;
    to = next?.key ?? stop.key;
    const start = Math.min(stop.hold ?? stop.top, next?.top ?? stop.top);
    t = next && next.top > start ? clamp((probe - start) / (next.top - start), 0, 1) : 0;
  });
  return {
    from,
    to,
    k: Math.round(clamp((smoothstep(t) - DABBY_REST) / (1 - DABBY_REST), 0, 1) * 1000) / 1000,
  };
}

const WORDS = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
];

/** "Eight" for headings like "Eight reasons to start."; numerals above twelve. */
export const countWord = (n: number) => WORDS[n] ?? String(n);
