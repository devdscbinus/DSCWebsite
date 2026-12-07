// Splits text for the letter and word reveals (components/shell/SplitText.astro) at
// build time: no layout shift and no text that depends on JavaScript.

export interface Glyph {
  c: string;
  /** Running index across the whole text; drives the stagger. */
  i: number;
}

export interface SplitResult {
  /** The text once, for screen readers. */
  plain: string;
  /** Words; in "chars" mode each holds its letters, in "words" mode a single glyph. */
  words: Glyph[][];
  /** Number of animated units (letters or words). */
  count: number;
}

export function splitText(text: string, mode: 'chars' | 'words' = 'chars'): SplitResult {
  const plain = text.replace(/\s+/g, ' ').trim();
  const raw = plain === '' ? [] : plain.split(' ');
  let i = 0;
  const words = raw.map((word) =>
    mode === 'words' ? [{ c: word, i: i++ }] : [...word].map((c) => ({ c, i: i++ })),
  );
  return { plain, words, count: i };
}
