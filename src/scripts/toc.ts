// Contents lists on detail pages: `aria-current` on the link of the section being read.
// Used by /projects/<slug> and /articles/<slug>.

export function trackSections(headings: HTMLElement[], links: HTMLAnchorElement[]) {
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((a) => a.removeAttribute('aria-current'));
        byId.get(e.target.id)?.setAttribute('aria-current', 'true');
      }
    },
    { rootMargin: '0px 0px -70% 0px' },
  );
  headings.forEach((h) => io.observe(h));
}
