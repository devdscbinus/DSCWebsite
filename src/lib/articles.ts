// Queries and labels for /articles and /articles/<slug>.
import { getEntry, type CollectionEntry } from 'astro:content';
import { getPublished } from './content';
import { formatDate } from './research';

export type Article = CollectionEntry<'articles'>;
export type ArticleTag = Article['data']['tags'][number];

/** Every tag, in the schema's order (filter chips follow it). */
export const ARTICLE_TAGS: ArticleTag[] = [
  'DSC Program',
  'Competition',
  'Education Program',
  'Tutorial',
];

/** Published articles, newest first. */
export async function getArticles(): Promise<Article[]> {
  const all = await getPublished('articles');
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** "Education Program · 27 May 2026" (the first tag stands for the article). */
export const eyebrowOf = (a: Article) =>
  [a.data.tags[0], formatDate(a.data.date)].filter(Boolean).join(' · ');

/** The author's Profile slug, name and role, from `people`. */
export async function authorOf(a: Article) {
  const person = await getEntry('people', a.data.author.id);
  return person ? { id: person.id, name: person.data.name, role: person.data.role } : undefined;
}

/** The related event's title and date, if any. */
export async function relatedEventOf(a: Article) {
  if (!a.data.relatedEvent) return undefined;
  const event = await getEntry('events', a.data.relatedEvent.id);
  return event && !event.data.draft
    ? { slug: event.id, title: event.data.title, date: event.data.date }
    : undefined;
}

export { formatDate };
