// The event module registry: one component per `type` key (docs/CONTENT-MODEL.md#event-modules).
// `satisfies` makes `astro check` fail when a type in content.config.ts has no component.
import type { EventEntry, EventModule, ModuleType } from './types';
import Hero from './Hero.astro';
import Announcement from './Announcement.astro';
import Registration from './Registration.astro';
import Countdown from './Countdown.astro';
import Overview from './Overview.astro';
import Highlights from './Highlights.astro';
import Audience from './Audience.astro';
import Agenda from './Agenda.astro';
import Speakers from './Speakers.astro';
import Partners from './Partners.astro';
import Venue from './Venue.astro';
import Timeline from './Timeline.astro';
import Prizes from './Prizes.astro';
import Rules from './Rules.astro';
import Results from './Results.astro';
import Stats from './Stats.astro';
import Gallery from './Gallery.astro';
import Video from './Video.astro';
import Materials from './Materials.astro';
import Testimonials from './Testimonials.astro';
import Committee from './Committee.astro';
import Faq from './Faq.astro';
import Contact from './Contact.astro';
import SocialEmbed from './SocialEmbed.astro';
import Related from './Related.astro';
import Showpiece from './Showpiece.astro';
import Custom from './Custom.astro';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each component takes its own module type
type AnyComponent = (props: any) => any;

export const MODULE_COMPONENTS = {
  hero: Hero,
  announcement: Announcement,
  registration: Registration,
  countdown: Countdown,
  overview: Overview,
  highlights: Highlights,
  audience: Audience,
  agenda: Agenda,
  speakers: Speakers,
  partners: Partners,
  venue: Venue,
  timeline: Timeline,
  prizes: Prizes,
  rules: Rules,
  results: Results,
  stats: Stats,
  gallery: Gallery,
  video: Video,
  materials: Materials,
  testimonials: Testimonials,
  committee: Committee,
  faq: Faq,
  contact: Contact,
  'social-embed': SocialEmbed,
  related: Related,
  showpiece: Showpiece,
  custom: Custom,
} satisfies Record<ModuleType, AnyComponent>;

/** A module's component, for rendering by `type` (TS can't pair each type with its props). */
export function moduleComponent(type: ModuleType) {
  return MODULE_COMPONENTS[type] as (props: {
    module: EventModule;
    event: EventEntry;
    id: string;
  }) => unknown;
}

/** Section ids: the type key (`registration` → `register`), numbered when repeated. */
export function sectionIds(types: ModuleType[]): string[] {
  const seen = new Map<string, number>();
  return types.map((type) => {
    const base = type === 'registration' ? 'register' : type;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  });
}
