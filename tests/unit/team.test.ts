import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  byOrder,
  CONTACTS,
  currentMembers,
  departmentHead,
  departmentHref,
  initials,
  pastGenerations,
  periodsOf,
  profileHref,
  roleHistory,
  STATUS_LABELS,
  teamLead,
  visibleContacts,
  type PersonLike,
} from '../../src/lib/team.ts';

const person = (id: string, data: Partial<PersonLike['data']> = {}): PersonLike => ({
  id,
  data: {
    name: id,
    role: 'PIC X',
    status: 'current',
    order: 0,
    history: [],
    ...data,
  },
});

describe('initials', () => {
  test('first and last word', () => {
    assert.equal(initials('ada lovelace'), 'AL');
    assert.equal(initials('Ada Byron Lovelace'), 'AL');
  });
  test('one word, extra spaces, empty', () => {
    assert.equal(initials('Ada'), 'A');
    assert.equal(initials('  Ada   King '), 'AK');
    assert.equal(initials(''), '');
  });
});

describe('hrefs and labels', () => {
  test('paths', () => {
    assert.equal(profileHref('a-b'), '/people/a-b');
    assert.equal(departmentHref('web-team'), '/team/web-team');
    assert.equal(STATUS_LABELS.alumni, 'Alumni');
    assert.equal(STATUS_LABELS.current, 'Current board');
  });
});

describe('byOrder', () => {
  test('order then name', () => {
    const list = [
      person('b', { order: 2, name: 'B' }),
      person('z', { order: 1, name: 'Z' }),
      person('a', { order: 2, name: 'A' }),
    ];
    assert.deepEqual(
      list.sort(byOrder).map((p) => p.id),
      ['z', 'a', 'b'],
    );
  });
});

describe('departmentHead / currentMembers', () => {
  const dept = { id: 'web' };
  const people = [
    person('alum', { department: dept, role: 'Head of Web', status: 'alumni', order: 0 }),
    person('m1', { department: dept, role: 'PIC Site', order: 5 }),
    person('h2', { department: dept, role: 'head of web team', order: 4 }),
    person('h1', { department: dept, role: 'Head of Web Team', order: 3 }),
    person('other', { department: { id: 'pr' }, role: 'Head of PR' }),
    person('headless', { department: dept, role: 'Aheadof' }),
  ];
  test('lowest order current Head, case-insensitive, ignores alumni', () => {
    assert.equal(departmentHead(people, 'web')?.id, 'h1');
    assert.equal(departmentHead(people, 'pr')?.id, 'other');
  });
  test('none', () => {
    assert.equal(departmentHead(people, 'exec'), undefined);
    assert.equal(
      departmentHead([person('x', { department: dept, role: 'PIC' })], 'web'),
      undefined,
    );
  });
  test('currentMembers sorted, no alumni', () => {
    assert.deepEqual(
      currentMembers(people, 'web').map((p) => p.id),
      ['headless', 'h1', 'h2', 'm1'],
    );
  });
});

describe('roleHistory', () => {
  test('current: Now, then history in order', () => {
    const p = person('a', {
      role: 'Head of Web',
      department: { id: 'web' },
      history: [
        { period: '2024–2025', department: { id: 'web' }, role: 'PIC Site' },
        { period: '2023–2024', role: 'Member' },
      ],
    });
    assert.deepEqual(roleHistory(p), [
      { period: 'Now', departmentId: 'web', role: 'Head of Web', current: true },
      { period: '2024–2025', departmentId: 'web', role: 'PIC Site', current: false },
      { period: '2023–2024', departmentId: undefined, role: 'Member', current: false },
    ]);
  });
  test('alumnus uses own period and skips the identical history entry', () => {
    const p = person('a', {
      status: 'alumni',
      role: 'General President',
      period: '2023–2024',
      department: { id: 'executive' },
      history: [
        { period: '2023–2024', department: { id: 'executive' }, role: 'General President' },
      ],
    });
    const rows = roleHistory(p);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].period, '2023–2024');
    assert.equal(rows[0].current, false);
  });
  test('alumnus without period has an empty one', () => {
    assert.equal(roleHistory(person('a', { status: 'alumni' }))[0].period, '');
  });
  test('same role in another period is kept', () => {
    const p = person('a', {
      period: '2025–2026',
      history: [{ period: '2024–2025', role: 'PIC X' }],
    });
    assert.equal(roleHistory(p).length, 2);
  });
});

describe('pastGenerations', () => {
  const web = { id: 'web' };
  const people = [
    person('alum-new', {
      status: 'alumni',
      department: web,
      period: '2024–2025',
      role: 'Head of Web',
      order: 2,
    }),
    person('alum-new2', {
      status: 'alumni',
      department: web,
      period: '2024–2025',
      role: 'PIC',
      order: 1,
    }),
    person('alum-old', {
      status: 'alumni',
      department: web,
      period: '2022–2023',
      role: 'PIC',
    }),
    person('alum-noperiod', { status: 'alumni', department: web, role: 'PIC' }),
    person('alum-elsewhere', { status: 'alumni', department: { id: 'pr' }, period: '2024–2025' }),
    person('now', {
      department: web,
      period: '2025–2026',
      role: 'Head of Web',
      history: [
        { period: '2025–2026', department: web, role: 'Head of Web' },
        { period: '2023–2024', department: web, role: 'PIC Site' },
        { period: '2023–2024', department: web, role: 'PIC Site' },
        { period: '2023–2024', department: { id: 'pr' }, role: 'Member' },
      ],
    }),
    person('moved', {
      status: 'alumni',
      department: { id: 'executive' },
      period: '2024–2025',
      role: 'Vice President',
      history: [{ period: '2023–2024', department: web, role: 'Member' }],
    }),
  ];
  const groups = pastGenerations(people, 'web');
  test('newest first, unknown period last', () => {
    assert.deepEqual(
      groups.map((g) => g.period),
      ['2024–2025', '2023–2024', '2022–2023', ''],
    );
  });
  test('people ordered, roles from the right source', () => {
    assert.deepEqual(
      groups[0].people.map((p) => [p.person.id, p.role]),
      [
        ['alum-new2', 'PIC'],
        ['alum-new', 'Head of Web'],
      ],
    );
  });
  test('history entries count, de-duplicated, current present role excluded', () => {
    assert.deepEqual(groups[1].people.map((p) => [p.person.id, p.role]).sort(), [
      ['moved', 'Member'],
      ['now', 'PIC Site'],
    ]);
    assert.ok(
      !groups.some((g) => g.people.some((p) => p.person.id === 'now' && p.role === 'Head of Web')),
    );
  });
  test('periodsOf drops empty periods', () => {
    assert.deepEqual(periodsOf(groups), ['2024–2025', '2023–2024', '2022–2023']);
  });
  test('empty department', () => {
    assert.deepEqual(pastGenerations(people, 'nope'), []);
  });
});

describe('contacts', () => {
  test('registry has the three keys', () => {
    assert.deepEqual(
      CONTACTS.map((c) => c.key),
      ['instagram', 'whatsapp', 'line'],
    );
  });
  test('missing block is all off', () => {
    assert.deepEqual(visibleContacts(person('a')), []);
  });
  test('instagram, whatsapp with and without message, line', () => {
    const p = person('a', {
      contacts: {
        instagram: { enabled: true, handle: 'dsc.binus' },
        whatsapp: { enabled: true, number: '6281', message: 'Hi from the DSC site' },
        line: { enabled: true, id: 'a b' },
      },
    });
    const c = visibleContacts(p);
    assert.deepEqual(
      c.map((x) => x.value),
      ['@dsc.binus', '+6281', 'a b'],
    );
    assert.equal(c[0].href, 'https://instagram.com/dsc.binus');
    assert.equal(c[1].href, 'https://wa.me/6281?text=Hi%20from%20the%20DSC%20site');
    assert.equal(c[2].href, 'https://line.me/ti/p/~a%20b');
    const bare = person('b', { contacts: { whatsapp: { enabled: true, number: '6281' } } });
    assert.equal(visibleContacts(bare)[0].href, 'https://wa.me/6281');
  });
  test('disabled is hidden even with a value; enabled but empty is hidden', () => {
    const p = person('a', {
      contacts: {
        instagram: { enabled: false, handle: 'x' },
        line: { enabled: true },
      },
    });
    assert.deepEqual(visibleContacts(p), []);
  });
  test('alumni: WhatsApp and LINE hide unless keepForAlumni; Instagram stays', () => {
    const p = person('a', {
      status: 'alumni',
      contacts: {
        instagram: { enabled: true, handle: 'x' },
        whatsapp: { enabled: true, number: '6281' },
        line: { enabled: true, id: 'l', keepForAlumni: true },
      },
    });
    assert.deepEqual(
      visibleContacts(p).map((c) => c.key),
      ['instagram', 'line'],
    );
    p.data.contacts!.whatsapp!.keepForAlumni = true;
    assert.deepEqual(
      visibleContacts(p).map((c) => c.key),
      ['instagram', 'whatsapp', 'line'],
    );
  });
});

describe('teamLead', () => {
  test('plural, singular, zero', () => {
    assert.equal(teamLead(16, 6), '16 students across 6 departments run the club this year.');
    assert.equal(teamLead(1, 1), '1 student across 1 department runs the club this year.');
    assert.equal(teamLead(0, 6), '');
  });
});
