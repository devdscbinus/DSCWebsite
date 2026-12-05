# Plan

Source: *DSC BINUS Website — Plan & Content Inventory* (Nov 2026, web lead). This file and the rest of `docs/` are the working copy; when they disagree with the original, `docs/` wins and the change is logged in [DECISIONS.md](DECISIONS.md).

## Goal

Move the Data Science Club (DSC) BINUS website off the university WordPress subpage ([student-activity.binus.ac.id/datascienceclub](https://student-activity.binus.ac.id/datascienceclub/)) onto its own domain (planned `dscbinus.com`, not yet bought), mainly for search visibility. The new site is static, English only, hosted on Cloudflare, and editable by non-developers through Sveltia CMS.

## Audience

- BINUS students deciding whether to join (Member, Activist, Pengurus tiers).
- Current members looking for events, assets and recruitment.
- Companies, partners and media (partnership and sponsorship enquiries).
- Future web-team maintainers (handover).

## Scope

**In:** the pages in the sitemap below, the nine content collections ([CONTENT-MODEL.md](CONTENT-MODEL.md)), Sveltia CMS, the contact/partnership API route, SEO basics, Cloudflare Web Analytics, handover docs.

**Out (for now):** custom registration forms (Google Forms are linked out instead), any bot that fills the BINUS registration form, user accounts, a database, payments, a light theme, Pagefind search (only once there are many articles).

**Budget:** free tools everywhere; the only expected cost is the domain.

## Sitemap

| Page | URL | Purpose | Indexed | Motion level |
| --- | --- | --- | --- | --- |
| Home | `/` | Hero + Join CTA, short about, benefits teaser, upcoming/recent events, latest articles, alumni testimonials, socials; open-recruitment block while one is open | Yes | Show |
| About | `/about` | Who DSC is (founded 2022), vision & mission, values, campuses (Alam Sutera, Kemanggisan), partners | Yes | Browse |
| Events | `/events`, `/events/<slug>` | Upcoming and past events; detail has description, date, venue, partners, recap, gallery (modules) | Yes | Browse / Read |
| Articles | `/articles`, `/articles/<slug>` | Blog; tags: DSC Program, Competition, Education Program, Tutorial | Yes | Browse / Read |
| Team | `/team`, `/team/<department>` | All departments + the Executive; department page: logo, description, head, members, past generations, events it runs | Yes | Browse |
| Profiles | `/people/<slug>` | One page per person, for life: role, department history, bio, contact toggles, publications, committee record | Only if `indexable` | Read |
| Projects | `/projects`, `/projects/<slug>` | Member projects, competition results, research code; links to GitHub/Colab/Streamlit/HF demos | Yes | Browse / Read |
| Research | `/research`, `/research/<slug>` | Papers by DSC Research members; submit button to Google Form; verification badge | Yes | Browse / Read |
| Join | `/join` | Tier overview, eight benefits, timeline, BINUS register button + step guide, FAQ, testimonials, open recruitment, "Once you're in" → assets | Yes | Browse |
| Contact | `/contact` (+ footer) | Email, socials, campuses, contact/partnership form | Yes | Read |
| Digital assets | `/assets` | Catalog of shared files linking to Google Drive | **No** (`noindex`, not in sitemap, not blocked in robots.txt) | Read |
| About this site | `/about-site` | How the site is built, web team per generation, how to report a problem | Yes | Read |

Footer: Digital assets, About this site, Contact, social links, BINUS links.

URL rules: departments live under `/team/`, people under `/people/` so slugs never clash with each other or top-level pages. Profile paths match the old site's `/people/<name-slug>/`. Keep old slugs so old URLs can redirect one to one (old site: `/YYYY/MM/DD/<slug>/`, `/gallery/<slug>/`, `/people/<name-slug>/`).

## Build order

The rollout is in [ROADMAP.md](ROADMAP.md). In short: docs and `AGENTS.md` → scaffold → guardrails (CI) → content collections + seed → spikes (Sveltia auth, Cloudflare deploy, contact route) → page slices, pilot first (`/research`) → launch tasks.

## Definition of done (per slice)

- `astro check`, build, lint, format check and link check pass in CI.
- The Cloudflare preview looks right on mobile and desktop, and a human reviewed it.
- Lighthouse: SEO ≥ 95, accessibility ≥ 95, performance ≥ 90 (may be revisited for motion-heavy pages; see [DESIGN.md](DESIGN.md#motion)).
- Reduced-motion and keyboard focus work.
- No invented content: unknowns are `TODO` / `draft: true`.
- `docs/` matches the code.
