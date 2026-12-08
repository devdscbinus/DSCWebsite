// Keeps docs/REDIRECTS.md in step with the content: every event's `oldPath` and every
// Profile slug must appear in it, so a new event or person cannot ship without a redirect row.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, test } from 'node:test';

const doc = readFileSync('docs/REDIRECTS.md', 'utf8');
const entries = (dir: string, ext: string) =>
  readdirSync(dir).filter((f) => f.endsWith(ext) && !f.startsWith('_'));

describe('docs/REDIRECTS.md', () => {
  test('lists the old path of every event that has one', () => {
    for (const file of entries('src/content/events', '.md')) {
      const front = readFileSync(`src/content/events/${file}`, 'utf8').split('---')[1];
      const oldPath = front.match(/^oldPath: (.+)$/m)?.[1];
      if (!oldPath) continue;
      assert.ok(doc.includes(`\`${oldPath}\``), `${file}: ${oldPath} is not in REDIRECTS.md`);
      assert.ok(doc.includes(`/events/${file.replace(/\.md$/, '')}/`), `${file}: no new path`);
    }
  });

  test('lists every Profile slug', () => {
    for (const file of entries('src/content/people', '.yaml')) {
      const slug = file.replace(/\.yaml$/, '');
      assert.ok(doc.includes(slug), `${slug} is not in REDIRECTS.md`);
    }
  });
});
