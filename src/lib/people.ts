// Content queries for the team pages. Pure helpers live in ./team.ts (which also
// exports profileHref / departmentHref).
import { getCollection, type CollectionEntry } from 'astro:content';
import { getPublished } from './content';
import { byOrder } from './team';

/** All people, sorted by order then name. People have no draft flag. */
export async function getPeople() {
  return (await getCollection('people')).sort(byOrder);
}

/** All departments, sorted by order then name. */
export async function getDepartments() {
  return (await getCollection('departments')).sort(
    (a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name),
  );
}

const newestFirst = <T extends { data: { date: Date } }>(a: T, b: T) =>
  b.data.date.getTime() - a.data.date.getTime();

/** Published publications the person authored, newest first. */
export async function publicationsOf(personId: string) {
  const all = await getPublished('publications');
  return all.filter((p) => p.data.authors.some((a) => a.person?.id === personId)).sort(newestFirst);
}

/** Published events whose visible Committee module lists the person, with their role there. */
export async function committeeRecordOf(
  personId: string,
): Promise<{ event: CollectionEntry<'events'>; role: string }[]> {
  const events = await getPublished('events');
  const out: { event: CollectionEntry<'events'>; role: string }[] = [];
  for (const event of events) {
    for (const m of event.data.modules) {
      if (m.type !== 'committee' || m.hidden) continue;
      const hit = m.people.find((p) => p.person?.id === personId);
      if (hit) {
        out.push({ event, role: hit.role });
        break;
      }
    }
  }
  return out.sort((a, b) => newestFirst(a.event, b.event));
}

/** Published events run by a department, newest first. */
export async function eventsRunBy(deptId: string) {
  const events = await getPublished('events');
  return events.filter((e) => e.data.department?.id === deptId).sort(newestFirst);
}
