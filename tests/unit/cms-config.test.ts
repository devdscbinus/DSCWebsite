// Keeps the Sveltia config (public/admin/config.yml) in step with the zod schemas in
// src/content.config.ts: every collection, every top-level field and every event module
// type must exist on both sides. Plain text scanning, so no YAML or TS parser is needed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';

const schemas = readFileSync('src/content.config.ts', 'utf8');
const cms = readFileSync('public/admin/config.yml', 'utf8');

const lines = (text: string) => text.split(/\r?\n/);
const indentOf = (line: string) => line.length - line.trimStart().length;

/** Collection names in `export const collections = { … }`. */
function schemaCollections(): string[] {
  const block = schemas.slice(schemas.indexOf('export const collections = {'));
  return [...block.slice(0, block.indexOf('};')).matchAll(/^\s+(\w+),/gm)].map((m) => m[1]);
}

/** Top-level keys of a collection's `z.object({ … })`. */
function schemaFields(collection: string): string[] {
  const start = schemas.indexOf(`const ${collection} = defineCollection(`);
  assert.notEqual(start, -1, `no defineCollection for ${collection}`);
  const rest = lines(schemas.slice(start));
  const open = rest.findIndex((line) => /object\(\{$/.test(line.trim()));
  const indent = indentOf(rest[open + 1]);
  const keys: string[] = [];
  for (const line of rest.slice(open + 1)) {
    if (line.trim() && indentOf(line) < indent) break;
    // `key: …`, or the shorthand `key,` (e.g. `contacts,`).
    const key = indentOf(line) === indent && /^(\w+)(?::|,$)/.exec(line.trim());
    if (key) keys.push(key[1]);
  }
  return keys;
}

/** The YAML block of one CMS collection (from its `- name:` to the next one). */
function cmsBlock(collection: string): string[] {
  const all = lines(cms);
  const start = all.indexOf(`  - name: ${collection}`);
  assert.notEqual(start, -1, `no CMS collection named ${collection}`);
  const end = all.findIndex((line, i) => i > start && /^ {2}- name: /.test(line));
  return all.slice(start, end === -1 ? undefined : end);
}

/** Names of the list items at the given indent inside a block. */
function namesAt(block: string[], indent: number): string[] {
  // `- name: x`, `- { name: x, … }`, or a flow map Prettier broke over lines (`- {` then `name: x,`).
  const pattern = new RegExp(`^ {${indent}}- (?:\\{ )?name: ([\\w-]+)`);
  const brokenFlow = new RegExp(`^ {${indent}}- \\{$`);
  return block
    .map((line, i) =>
      brokenFlow.test(line)
        ? /^\s*name: ([\w-]+),/.exec(block[i + 1] ?? '')?.[1]
        : pattern.exec(line)?.[1],
    )
    .filter((name) => name !== undefined);
}

/** Top-level field names of a CMS collection (the shallowest `fields:` list). */
function cmsFields(collection: string): string[] {
  const block = cmsBlock(collection);
  const fieldsLine = block
    .filter((line) => line.trim() === 'fields:')
    .sort((a, b) => indentOf(a) - indentOf(b))[0];
  return namesAt(block, indentOf(fieldsLine) + 2);
}

describe('CMS config', () => {
  test('commits to main', () => {
    assert.match(cms, /^ {2}branch: main$/m);
  });

  test('has one collection per content collection', () => {
    const cmsCollections = namesAt(lines(cms), 2);
    assert.deepEqual([...cmsCollections].sort(), [...schemaCollections()].sort());
  });

  for (const collection of schemaCollections()) {
    test(`${collection}: same top-level fields as the schema`, () => {
      // A Markdown entry's body is not a schema field.
      const fields = cmsFields(collection).filter((name) => name !== 'body');
      assert.deepEqual([...fields].sort(), [...schemaFields(collection)].sort());
    });
  }

  test('events: every module type, each with a hidden toggle', () => {
    const schemaTypes = [...schemas.matchAll(/mod\('([a-z-]+)'/g)].map((m) => m[1]);
    assert.equal(schemaTypes.length, 27);

    const events = cmsBlock('events');
    const typesAt = events.findIndex((line) => line.trim() === 'types:');
    assert.notEqual(typesAt, -1, 'the modules list has no types');
    const typeIndent = indentOf(events[typesAt]) + 2;
    // From `types:` to the end of the list (the next line indented less than its items).
    const after = events.slice(typesAt + 1);
    const end = after.findIndex((line) => line.trim() && indentOf(line) < typeIndent);
    const block = after.slice(0, end === -1 ? undefined : end);
    const cmsTypes = namesAt(block, typeIndent);
    assert.deepEqual(cmsTypes, schemaTypes);

    const hiddenToggles = namesAt(block, typeIndent + 4).filter((name) => name === 'hidden');
    assert.equal(hiddenToggles.length, schemaTypes.length);
  });
});
