// Main navigation. A page joins this list in the slice that builds it: the CI link
// check fails on links to pages that don't exist yet (docs/ROADMAP.md).

export interface NavItem {
  label: string;
  href: string;
}

/** Header links (Home is the logo). Mockup order: About, Events, Team, Projects, Research. */
export const MAIN_NAV: NavItem[] = [
  { label: 'About', href: '/about' },
  { label: 'Events', href: '/events' },
  { label: 'Team', href: '/team' },
  { label: 'Projects', href: '/projects' },
  { label: 'Research', href: '/research' },
];

/** Footer links. Mockup order: About, Events, Articles, Team, Projects, Research, Contact, Digital assets, About this site. */
export const FOOTER_NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Join', href: '/join' },
  { label: 'Events', href: '/events' },
  { label: 'Articles', href: '/articles' },
  { label: 'Team', href: '/team' },
  { label: 'Projects', href: '/projects' },
  { label: 'Research', href: '/research' },
  { label: 'Contact', href: '/contact' },
  { label: 'Digital assets', href: '/assets' },
  { label: 'About this site', href: '/about-site' },
];

/** `aria-current="page"` for the link's own section (`/research/x` → Research). */
export function isCurrent(href: string, pathname: string): boolean {
  const path = pathname.replace(/\/$/, '') || '/';
  return href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);
}
