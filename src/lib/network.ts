// Pure logic for the Home hero network: which content becomes a node, and the hover
// tip words. No Astro imports, so node:test runs it (tests/unit/network.test.ts).

export type NodeKind = 'event' | 'department' | 'project' | 'publication';

export interface NetworkNode {
  kind: NodeKind;
  label: string;
  /** Every node opens a page. */
  href: string;
}

/** Order of kinds on screen, in the legend and in the node list. */
export const NODE_KINDS: NodeKind[] = ['event', 'department', 'project', 'publication'];

export const NODE_KIND_LABELS: Record<NodeKind, string> = {
  event: 'Event',
  department: 'Department',
  project: 'Project',
  publication: 'Publication',
};

export const NODE_KIND_PLURALS: Record<NodeKind, string> = {
  event: 'Events',
  department: 'Departments',
  project: 'Projects',
  publication: 'Publications',
};

/** How many content nodes the hero carries at most (the layout has spots for 14). */
export const MAX_NETWORK_NODES = 12;

/**
 * Up to `max` nodes, balanced across the kinds that have content: one from each kind
 * in turn until the cap or until every kind is used up. Kinds without entries are
 * skipped. The result is grouped by kind (NODE_KINDS order); each kind keeps its
 * input order, so callers sort first.
 */
export function pickNetworkNodes(
  byKind: Partial<Record<NodeKind, { label: string; href: string }[]>>,
  max = MAX_NETWORK_NODES,
): NetworkNode[] {
  const taken: Record<NodeKind, number> = { event: 0, department: 0, project: 0, publication: 0 };
  let total = 0;
  let progressed = true;
  while (total < max && progressed) {
    progressed = false;
    for (const kind of NODE_KINDS) {
      if (total >= max) break;
      if (taken[kind] < (byKind[kind]?.length ?? 0)) {
        taken[kind]++;
        total++;
        progressed = true;
      }
    }
  }
  return NODE_KINDS.flatMap((kind) =>
    (byKind[kind] ?? []).slice(0, taken[kind]).map((n) => ({ kind, label: n.label, href: n.href })),
  );
}

/** Kinds present in `nodes`, in display order (for the legend). */
export const kindsPresent = (nodes: { kind: NodeKind }[]): NodeKind[] =>
  NODE_KINDS.filter((k) => nodes.some((n) => n.kind === k));

/** Index of the point nearest to (x, y) within `radius`, or -1. */
export function nearestNode(
  points: { x: number; y: number }[],
  x: number,
  y: number,
  radius: number,
): number {
  let best = -1;
  let bestD = radius * radius;
  points.forEach((p, i) => {
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}
