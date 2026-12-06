// A small, safe Markdown subset for rich-text fields inside frontmatter (event module
// bodies, FAQ answers). Entry bodies still go through Astro's own Markdown pipeline.
// Supported: paragraphs, line breaks, `-`/`*` and `1.` lists, `###`/`####` headings,
// **bold**, *italic*/_italic_, `code` and [links](url). Any HTML is escaped.

const escapeHtml = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

/** Only web, mail, phone, site-relative and in-page links; anything else stays text. */
const SAFE_URL = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;

/** Placeholder for code spans while other inline rules run (a private-use character). */
const MARK = String.fromCharCode(0xe000);

/** Inline formatting on one already-escaped line of text. */
export function renderInline(raw: string): string {
  const codes: string[] = [];
  let s = escapeHtml(raw).replace(/`([^`]+)`/g, (_, code: string) => {
    codes.push(`<code>${code}</code>`);
    return `${MARK}${codes.length - 1}${MARK}`;
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label: string, href: string) => {
    const url = href.replaceAll('&amp;', '&');
    if (!SAFE_URL.test(url)) return whole;
    const external = /^https?:\/\//i.test(url);
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(url)}"${attrs}>${label}</a>`;
  });
  s = s
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/(^|\W)_(?!\s)(.+?)_(?!\w)/g, '$1<em>$2</em>');
  return s.replace(new RegExp(`${MARK}(\\d+)${MARK}`, 'g'), (_, i: string) => codes[Number(i)]);
}

/** Block-level rendering: paragraphs, lists and small headings. */
export function renderMarkdown(source: string): string {
  const blocks = source
    .replaceAll('\r\n', '\n')
    .trim()
    .split(/\n\s*\n/);
  return blocks
    .map((block) => {
      const lines = block.split('\n').map((l) => l.trim());
      if (lines.every((l) => /^[-*]\s+/.test(l))) {
        return `<ul>${lines.map((l) => `<li>${renderInline(l.replace(/^[-*]\s+/, ''))}</li>`).join('')}</ul>`;
      }
      if (lines.every((l) => /^\d+\.\s+/.test(l))) {
        return `<ol>${lines.map((l) => `<li>${renderInline(l.replace(/^\d+\.\s+/, ''))}</li>`).join('')}</ol>`;
      }
      const heading = /^(#{3,4})\s+(.+)$/.exec(lines[0]);
      if (heading && lines.length === 1) {
        const level = heading[1].length;
        return `<h${level}>${renderInline(heading[2])}</h${level}>`;
      }
      return `<p>${lines.map(renderInline).join('<br />')}</p>`;
    })
    .join('');
}
