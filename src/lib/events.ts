// Event wording and pure logic shared by Home and the events pages. No runtime
// imports from astro:content here, so tests/unit/events.test.ts can load it in Node.
import type { CollectionEntry } from 'astro:content';

type EventType = NonNullable<CollectionEntry<'events'>['data']['type']>;

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  workshop: 'Workshop',
  seminar: 'Seminar',
  'company-visit': 'Company visit',
  competition: 'Competition',
  leadership: 'Leadership',
  social: 'Social',
  pkm: 'PKM',
  recruitment: 'Recruitment',
  expo: 'Expo',
  outing: 'Outing',
};

const WIB = 'Asia/Jakarta';

/** Event dates are shown in WIB, where the club is. */
export const formatEventDate = (date: Date) =>
  date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: WIB,
  });

/** "10 Oct 2026, 19:00 WIB". A bare date (midnight UTC) has no meaningful time, so it shows none. */
export function formatEventDateTime(date: Date): string {
  const day = formatEventDate(date);
  const bare = date.getUTCHours() === 0 && date.getUTCMinutes() === 0;
  if (bare) return day;
  const time = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: WIB,
  });
  return `${day}, ${time} WIB`;
}

/** "10 Oct 2026" or "10–11 Oct 2026" / "30 Sep – 2 Oct 2026" for multi-day events. */
export function formatEventRange(start: Date, end?: Date): string {
  if (!end || formatEventDate(start) === formatEventDate(end)) return formatEventDate(start);
  return `${formatEventDate(start)} – ${formatEventDate(end)}`;
}

/** The year an event belongs to, in WIB. */
export const eventYear = (date: Date) =>
  Number(date.toLocaleDateString('en-GB', { year: 'numeric', timeZone: WIB }));

interface Dated {
  data: { date: Date; endDate?: Date };
}

const endOf = (e: Dated) => e.data.endDate ?? e.data.date;

/** Upcoming (soonest first) and past (newest first); an event is upcoming until it ends. */
export function splitEvents<T extends Dated>(events: T[], now = new Date()) {
  const upcoming = events
    .filter((e) => endOf(e).getTime() >= now.getTime())
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
  const past = events
    .filter((e) => endOf(e).getTime() < now.getTime())
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  return { upcoming, past };
}

/** Past events as year groups, newest year first, order inside kept. */
export function groupByYear<T extends Dated>(events: T[]): { year: number; events: T[] }[] {
  const groups = new Map<number, T[]>();
  for (const e of events) {
    const year = eventYear(e.data.date);
    groups.set(year, [...(groups.get(year) ?? []), e]);
  }
  return [...groups].sort((a, b) => b[0] - a[0]).map(([year, items]) => ({ year, events: items }));
}

// ---------------------------------------------------------------------------
// Countdown and the Registration CTA
// ---------------------------------------------------------------------------

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** The target has passed. */
  done: boolean;
}

export function countdownParts(target: Date, now = new Date()): CountdownParts {
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  const s = Math.floor(ms / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    done: false,
  };
}

/** Short running label: "3d 4h", "4h 12m", "12m", "under a minute". */
export function countdownShort(p: CountdownParts): string {
  if (p.done) return '';
  if (p.days) return `${p.days}d ${p.hours}h`;
  if (p.hours) return `${p.hours}h ${p.minutes}m`;
  if (p.minutes) return `${p.minutes}m`;
  return 'under a minute';
}

/** Chip text for a registration deadline, always in words. */
export function registrationChip(deadline: Date, now = new Date()): string {
  const p = countdownParts(deadline, now);
  return p.done ? 'Registration closed' : `Registration closes in ${countdownShort(p)}`;
}

// ---------------------------------------------------------------------------
// Modules
// ---------------------------------------------------------------------------

/** Modules editors left on, in their order. */
export const visibleModules = <M extends { hidden?: boolean }>(modules: M[]) =>
  modules.filter((m) => !m.hidden);

// ---------------------------------------------------------------------------
// Flagship theme presets → token values (decorative only; text colors never change)
// ---------------------------------------------------------------------------

export interface EventTheme {
  accent: 'neon-cyan' | 'neon-ice' | 'dabby-orange' | 'dabby-amber';
  heroVariant: 'image' | 'video' | 'gradient' | 'interactive';
  pattern: 'none' | 'grid' | 'scanlines' | 'dots';
  fonts: 'default' | 'mono-display';
}

/**
 * Classes and custom properties for a flagship page. The accent is a token name
 * and only feeds glows, hairlines and the background pattern (docs/DECISIONS.md).
 */
export function themeStyle(theme: EventTheme | undefined) {
  if (!theme) return { classes: [] as string[], style: {} as Record<string, string> };
  return {
    classes: [
      'flagship',
      `pattern-${theme.pattern}`,
      ...(theme.fonts === 'mono-display' ? ['mono-display'] : []),
    ],
    style: { '--accent': `var(--${theme.accent})` },
  };
}

// ---------------------------------------------------------------------------
// Open Graph image: ogImage → cover → site default (docs/CONTENT-MODEL.md)
// ---------------------------------------------------------------------------

export interface OgImage {
  /** Site path (`/og/...` or a built asset path); made absolute by the page. */
  src: string;
  alt: string;
  width: number;
  height: number;
}

export function pickOgImage(candidates: {
  ogImage?: string;
  ogImageAlt?: string;
  cover?: { src: string; alt?: string };
  siteDefault?: string;
  siteDefaultAlt?: string;
}): OgImage | undefined {
  const size = { width: 1200, height: 630 };
  if (candidates.ogImage)
    return { src: candidates.ogImage, alt: candidates.ogImageAlt ?? '', ...size };
  if (candidates.cover)
    return { src: candidates.cover.src, alt: candidates.cover.alt ?? '', ...size };
  if (candidates.siteDefault)
    return { src: candidates.siteDefault, alt: candidates.siteDefaultAlt ?? '', ...size };
  return undefined;
}

// ---------------------------------------------------------------------------
// Event JSON-LD (schema.org/Event), from filled fields only
// ---------------------------------------------------------------------------

export interface EventLdInput {
  title: string;
  description: string;
  url?: string;
  date: Date;
  endDate?: Date;
  venue?: string;
  campus?: string;
  image?: string;
  partners?: string[];
  registration?: { url: string; deadline: Date; feeText?: string };
  organizer: { name: string; url?: string };
}

export function eventJsonLd(e: EventLdInput): Record<string, unknown> {
  const place = [e.venue, e.campus && `BINUS University ${e.campus}`].filter(Boolean).join(', ');
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: e.title,
    description: e.description,
    startDate: e.date.toISOString(),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    organizer: { '@type': 'Organization', name: e.organizer.name, url: e.organizer.url },
  };
  if (e.url) ld.url = e.url;
  if (e.endDate) ld.endDate = e.endDate.toISOString();
  if (place) ld.location = { '@type': 'Place', name: place, address: place };
  if (e.image) ld.image = [e.image];
  if (e.partners?.length)
    ld.sponsor = e.partners.map((name) => ({ '@type': 'Organization', name }));
  if (e.registration) {
    ld.offers = {
      '@type': 'Offer',
      url: e.registration.url,
      validThrough: e.registration.deadline.toISOString(),
      ...(e.registration.feeText ? { description: e.registration.feeText } : {}),
    };
  }
  return ld;
}

/** JSON for a `<script type="application/ld+json">`, safe against `</script>`. */
export const jsonLdHtml = (ld: unknown) => JSON.stringify(ld).replaceAll('<', '\\u003c');
