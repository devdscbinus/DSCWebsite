// Types shared by the event module components (one per `type` in content.config.ts).
import type { CollectionEntry } from 'astro:content';

export type EventEntry = CollectionEntry<'events'>;
export type EventModule = EventEntry['data']['modules'][number];
export type ModuleType = EventModule['type'];
export type ModuleOf<T extends ModuleType> = Extract<EventModule, { type: T }>;

/** Every module component takes these props. */
export interface ModuleProps<T extends ModuleType> {
  module: ModuleOf<T>;
  event: EventEntry;
  /** Unique section id on the page (`agenda`, `agenda-2`). */
  id: string;
}

/** Section labels, also used by the page's contents list. */
export const MODULE_LABELS: Record<ModuleType, string> = {
  hero: 'Hero',
  announcement: 'Announcement',
  registration: 'Registration',
  countdown: 'Countdown',
  overview: 'Overview',
  highlights: 'Highlights',
  audience: 'Who should join',
  agenda: 'Agenda',
  speakers: 'Speakers & mentors',
  partners: 'Partners & sponsors',
  venue: 'Venue',
  timeline: 'Timeline',
  prizes: 'Prizes',
  rules: 'Rules & guidebook',
  results: 'Results & winners',
  stats: 'Recap',
  gallery: 'Gallery',
  video: 'Video',
  materials: 'Materials',
  testimonials: 'Testimonials',
  committee: 'Committee',
  faq: 'FAQ',
  contact: 'Contact',
  'social-embed': 'On social',
  related: 'Related',
  showpiece: 'Showpiece',
  custom: 'More',
};
