// Event wording shared by Home and (from slice 10) the events pages.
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

/** Event dates are shown in WIB, where the club is. */
export const formatEventDate = (date: Date) =>
  date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
