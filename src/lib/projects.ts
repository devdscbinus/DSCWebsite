// Queries and labels for /projects and /projects/<slug>.
import { getEntry, type CollectionEntry } from 'astro:content';
import { getPublished } from './content';
import { pickFeatured } from './project-filter';
import type { Publication } from './research';

export type Project = CollectionEntry<'projects'>;

export const PROJECT_TYPE_LABELS: Record<Project['data']['type'], string> = {
  competition: 'Competition',
  research: 'Research',
  personal: 'Personal',
};

/** Published projects, newest first. */
export async function getProjects(): Promise<Project[]> {
  const all = await getPublished('projects');
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const featuredProject = (projects: Project[]) => pickFeatured(projects);

/** "Competition · 2026 · Finalist" */
export const eyebrowOf = (p: Project) =>
  [PROJECT_TYPE_LABELS[p.data.type], p.data.date.getUTCFullYear(), p.data.result]
    .filter(Boolean)
    .join(' · ');

export interface Member {
  name: string;
  role: string;
  slug: string;
}

/** Team members in order, from `people`. */
export async function membersOf(project: Project): Promise<Member[]> {
  const members = await Promise.all(
    project.data.people.map(async (ref) => {
      const person = await getEntry('people', ref.id);
      return person ? { name: person.data.name, role: person.data.role, slug: ref.id } : undefined;
    }),
  );
  return members.filter((m): m is Member => !!m);
}

/** Publications that name this project as their `relatedProject`. */
export const publicationsAbout = (project: Project, pubs: Publication[]) =>
  pubs.filter((p) => p.data.relatedProject?.id === project.id);
