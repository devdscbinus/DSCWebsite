// Team pure logic shared by /team, /team/<department> and /people/<slug>. No runtime
// imports from astro:content, so tests/unit/team.test.ts can load it in Node. The
// shapes below are minimal and compatible with CollectionEntry<'people'>.

export interface HistoryEntry {
  period: string;
  department?: { id: string };
  role: string;
}

export interface ContactsData {
  instagram?: { enabled: boolean; handle?: string };
  whatsapp?: { enabled: boolean; number?: string; message?: string; keepForAlumni?: boolean };
  line?: { enabled: boolean; id?: string; keepForAlumni?: boolean };
}

export interface PersonLike {
  id: string;
  data: {
    name: string;
    role: string;
    department?: { id: string };
    status: 'current' | 'alumni';
    order: number;
    period?: string;
    generation?: string;
    history: HistoryEntry[];
    contacts?: ContactsData;
  };
}

export const STATUS_LABELS = { current: 'Current board', alumni: 'Alumni' } as const;

/** Where a Profile / a Department page lives. */
export const profileHref = (slug: string) => `/people/${slug}`;
export const departmentHref = (slug: string) => `/team/${slug}`;

/** First letters of the first and last word, uppercase ("Ada Lovelace" → "AL", "Ada" → "A"). */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

/** Sort by `order`, then name. */
export const byOrder = (a: PersonLike, b: PersonLike) =>
  a.data.order - b.data.order || a.data.name.localeCompare(b.data.name);

const isCurrentIn = (p: PersonLike, deptId: string) =>
  p.data.status === 'current' && p.data.department?.id === deptId;

/**
 * The current person whose role starts with "Head of" (lowest order), if any.
 * The Executive has no Head: its officers are the core board.
 */
export function departmentHead<P extends PersonLike>(people: P[], deptId: string): P | undefined {
  return people
    .filter((p) => isCurrentIn(p, deptId) && /^head of\b/i.test(p.data.role.trim()))
    .sort(byOrder)[0];
}

/** Current people in the department, sorted by order. */
export const currentMembers = <P extends PersonLike>(people: P[], deptId: string): P[] =>
  people.filter((p) => isCurrentIn(p, deptId)).sort(byOrder);

export interface RoleRow {
  period: string;
  departmentId?: string;
  role: string;
  current: boolean;
}

/**
 * Role history for a Profile: the present (or final) role first, then `history` in the
 * given order, skipping an entry identical to the first row.
 */
export function roleHistory(person: PersonLike): RoleRow[] {
  const { data } = person;
  const current = data.status === 'current';
  const first: RoleRow = {
    period: data.period ?? (current ? 'Now' : ''),
    departmentId: data.department?.id,
    role: data.role,
    current,
  };
  const rest = data.history
    .filter(
      (h) =>
        !(
          h.role === first.role &&
          h.period === first.period &&
          h.department?.id === first.departmentId
        ),
    )
    .map((h): RoleRow => ({
      period: h.period,
      departmentId: h.department?.id,
      role: h.role,
      current: false,
    }));
  return [first, ...rest];
}

export interface Generation<P extends PersonLike> {
  /** '' when the period is unknown; the caller labels it. */
  period: string;
  people: { person: P; role: string }[];
}

/**
 * Past generations of a department: alumni whose department it is, plus any person's
 * `history` entries for it. A current person's present role is not a past one. Newest
 * period first, unknown period last; people within a group by order.
 */
export function pastGenerations<P extends PersonLike>(
  people: P[],
  deptId: string,
): Generation<P>[] {
  const groups = new Map<string, Generation<P>>();
  const seen = new Set<string>();
  const add = (person: P, period: string, role: string) => {
    const key = `${person.id}\u0000${period}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (!groups.has(period)) groups.set(period, { period, people: [] });
    groups.get(period)!.people.push({ person, role });
  };
  for (const person of people) {
    const { data } = person;
    if (data.status === 'alumni' && data.department?.id === deptId) {
      add(person, data.period ?? '', data.role);
    }
    for (const h of data.history) {
      if (h.department?.id !== deptId) continue;
      // The same row as the person's own alumnus entry is already added above (de-duped).
      if (data.status === 'current' && h.role === data.role && h.period === data.period) continue;
      add(person, h.period, h.role);
    }
  }
  const sorted = [...groups.values()].sort((a, b) => {
    if (!a.period) return b.period ? 1 : 0;
    if (!b.period) return -1;
    return b.period.localeCompare(a.period);
  });
  for (const g of sorted) g.people.sort((a, b) => byOrder(a.person, b.person));
  return sorted;
}

/** The periods of the groups, in order (for the /team period filter). Unknown periods are left out. */
export const periodsOf = (groups: { period: string }[]): string[] =>
  groups.map((g) => g.period).filter(Boolean);

// Contact registry. LinkedIn, GitHub or email can be added as one more entry here
// (plus its field in the schema, the CMS config and docs/CONTENT-MODEL.md).
export type ContactKey = 'instagram' | 'whatsapp' | 'line';

export interface ContactDef {
  key: ContactKey;
  label: string;
  /** The schema field holding the value. */
  field: 'handle' | 'number' | 'id';
  /** Text shown on the button. */
  display: (value: string) => string;
  href: (value: string, extra?: { message?: string }) => string;
}

export const CONTACTS: ContactDef[] = [
  {
    key: 'instagram',
    label: 'Instagram',
    field: 'handle',
    display: (v) => `@${v}`,
    href: (v) => `https://instagram.com/${v}`,
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    field: 'number',
    display: (v) => `+${v}`,
    href: (v, extra) =>
      `https://wa.me/${v}${extra?.message ? `?text=${encodeURIComponent(extra.message)}` : ''}`,
  },
  {
    key: 'line',
    label: 'LINE',
    field: 'id',
    display: (v) => v,
    href: (v) => `https://line.me/ti/p/~${encodeURIComponent(v)}`,
  },
];

export interface VisibleContact {
  key: ContactKey;
  label: string;
  value: string;
  href: string;
}

/**
 * Contacts to render: enabled and filled. WhatsApp and LINE also need the person to be
 * current, or `keepForAlumni`. A missing `contacts` block means everything is off.
 */
export function visibleContacts(person: PersonLike): VisibleContact[] {
  const contacts = person.data.contacts;
  if (!contacts) return [];
  const out: VisibleContact[] = [];
  for (const def of CONTACTS) {
    const entry = contacts[def.key] as
      | ({ enabled: boolean; keepForAlumni?: boolean; message?: string } & Record<string, unknown>)
      | undefined;
    if (!entry?.enabled) continue;
    const value = entry[def.field];
    if (typeof value !== 'string' || !value) continue;
    const restricted = def.key === 'whatsapp' || def.key === 'line';
    if (restricted && person.data.status !== 'current' && !entry.keepForAlumni) continue;
    out.push({
      key: def.key,
      label: def.label,
      value: def.display(value),
      href: def.href(value, { message: entry.message }),
    });
  }
  return out;
}

/** The /team hero lead: "16 students across 6 departments run the club this year." */
export function teamLead(currentCount: number, deptCount: number): string {
  if (currentCount <= 0) return '';
  const students = `${currentCount} ${currentCount === 1 ? 'student' : 'students'}`;
  const depts = `${deptCount} ${deptCount === 1 ? 'department' : 'departments'}`;
  return `${students} across ${depts} ${currentCount === 1 ? 'runs' : 'run'} the club this year.`;
}
