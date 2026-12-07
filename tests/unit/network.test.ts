import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { kindsPresent, nearestNode, pickNetworkNodes } from '../../src/lib/network.ts';

const items = (prefix: string, n: number) =>
  Array.from({ length: n }, (_, i) => ({ label: `${prefix}${i}`, href: `/${prefix}/${i}` }));
const counts = (nodes: { kind: string }[]) =>
  nodes.reduce<Record<string, number>>((m, n) => ({ ...m, [n.kind]: (m[n.kind] ?? 0) + 1 }), {});

describe('pickNetworkNodes', () => {
  test('balances kinds up to the cap', () => {
    const nodes = pickNetworkNodes({
      event: items('e', 10),
      department: items('d', 10),
      project: items('p', 10),
      publication: items('r', 10),
    });
    assert.equal(nodes.length, 12);
    assert.deepEqual(counts(nodes), { event: 3, department: 3, project: 3, publication: 3 });
  });

  test('a short kind gives its share to the others', () => {
    const nodes = pickNetworkNodes({
      event: items('e', 1),
      department: items('d', 8),
      project: [],
      publication: items('r', 8),
    });
    assert.equal(nodes.length, 12);
    assert.deepEqual(counts(nodes), { event: 1, department: 6, publication: 5 });
  });

  test('takes everything when under the cap, grouped by kind, input order kept', () => {
    const nodes = pickNetworkNodes({ publication: items('r', 2), event: items('e', 2) });
    assert.deepEqual(
      nodes.map((n) => n.label),
      ['e0', 'e1', 'r0', 'r1'],
    );
    assert.equal(nodes[0]!.href, '/e/0');
  });

  test('empty content gives no nodes', () => {
    assert.deepEqual(pickNetworkNodes({}), []);
  });
});

describe('legend kinds and hit testing', () => {
  test('kindsPresent follows display order', () => {
    assert.deepEqual(kindsPresent([{ kind: 'publication' }, { kind: 'event' }]), [
      'event',
      'publication',
    ]);
  });

  test('nearestNode picks the closest within the radius', () => {
    const pts = [
      { x: 10, y: 10 },
      { x: 50, y: 50 },
    ];
    assert.equal(nearestNode(pts, 48, 52, 26), 1);
    assert.equal(nearestNode(pts, 200, 200, 26), -1);
  });
});
