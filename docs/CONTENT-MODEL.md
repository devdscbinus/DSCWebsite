# Content model

Nine collections drive every page. Each has a zod schema in Astro and a matching Sveltia collection. A schema change updates this file and the seed in the same PR.

General rules:

- Every image field has a **required** alt text field.
- `draft: true` entries are excluded from the build. Unknown facts are `TODO` with `draft: true`, never guessed.
- Slugs are lowercase-hyphenated, correctly spelled (`human-capital`), and reuse the old site's slug where one exists.
- Relations (department, person, project, event, article) are by slug, so renaming in the CMS updates everywhere.
- Every form URL (Google Forms, BINUS registration) lives in content, never in code.

## events

| Field | Type | Notes |
| --- | --- | --- |
| `title`, `slug` | text | |
| `date`, `endDate?` | datetime (WIB) | `status` (upcoming / past) is derived at build time |
| `venue`, `campus` | text / select | Campuses: Alam Sutera, Kemanggisan |
| `type` | select | workshop, seminar, company visit, competition, leadership, social, PKM, recruitment (expo/outing still to confirm, see inventory) |
| `tier` | select, recruitment only | Activist / Pengurus |
| `department?` | relation → departments | Department that runs it |
| `partners[]` | list | |
| `cover` + `coverAlt` | image | Required |
| `summary`, `seoDescription` | text | |
| `body` | markdown | |
| `ogImage` + `ogImageAlt` | image, required | See OG images below |
| `layout` | select | standard / flagship |
| `theme` | group, flagship only | accent preset (+ custom), hero variant, background pattern, font pairing preset, OG image; maps to CSS custom properties |
| `modules[]` | typed list | See Event modules |
| `draft` | toggle | |

Preset drafts to duplicate: `_template-workshop`, `_template-competition`, `_template-seminar`, `_template-flagship`.

### Event modules

`modules` is a Sveltia list with variable `types`; each item has a `hidden` toggle. One component per type in `src/components/event-modules/<Type>.astro`, joined by a registry map; validated by a zod discriminated union so a malformed module fails the build.

| # | Type | Main fields | Phase |
| --- | --- | --- | --- |
| 1 | Hero | variant (image / video / gradient / interactive), heading, subheading, buttons | All |
| 2 | Announcement banner | text, link, tone (info / warning) | Before |
| 3 | Registration CTA | form URL, deadline, quota, fee text, button label, closed message; auto-closes after deadline | Before |
| 4 | Countdown | target (start / deadline); runs in browser | Before |
| 5 | Overview | rich text | All |
| 6 | Highlights / benefits | items[] (icon, title, text) | Before |
| 7 | Who should join | audience text, requirements[] | Before |
| 8 | Agenda | items[] (day, time, title, speaker, location) | Before / During |
| 9 | Speakers & mentors | people[] (name, title, organization, photo, LinkedIn, bio) | Before |
| 10 | Partners & sponsors | partners[] (name, logo, URL, tier) | All |
| 11 | Venue & map | room, address, map URL, notes | Before |
| 12 | Competition timeline | stages[] (name, date, description) | Before |
| 13 | Prizes | prizes[] (rank, reward, note) | Before |
| 14 | Rules & guidebook | rich text, files[] (PDF) | Before |
| 15 | Results & winners | winners[] (rank, team, members, project link) | After |
| 16 | Recap stats | stats[] (value, label) | After |
| 17 | Photo gallery | images[] (file, alt, caption), layout (grid / masonry / carousel); upload size limit | After |
| 18 | Video | URL, title, poster image | All |
| 19 | Materials & resources | items[] (label, URL, kind) | After |
| 20 | Participant testimonials | quotes[] (name, role, quote, photo) | After |
| 21 | Committee | people[] (relation to `people` or plain name, role, photo?); linked people get the event on their profile. Names need consent (UU PDP). | All |
| 22 | FAQ | items[] (question, answer) | Before |
| 23 | Contact person | name, role, email / Instagram / WhatsApp link | Before |
| 24 | Social embed | post URL (Instagram / TikTok) | All |
| 25 | Related | events[], articles[] (relations) | After |
| 26 | Interactive showpiece | component (select from `src/components/showpieces/`), props (key/value) | All |
| 27 | Custom section | heading, rich text, image, alignment | All |

### OG images (events, articles, projects, publications)

- `ogImage` (required on events) + `ogImageAlt` (required). 1200×630, JPG or PNG, ideally < 300 KB. Not WebP; make sure the uploader's WebP optimization skips this field.
- Stored in a dedicated folder, e.g. `public/og/events/<slug>.jpg`, served as-is (not through `<Image>`).
- Meta: absolute `og:image` / `twitter:image`, plus `og:image:width`, `og:image:height`, `og:image:alt`.
- Fallback: ogImage → cover → `site` default OG image.
- Replacing: upload under a new filename (`<slug>-v2.jpg`) to bust platform caches.

## articles

title, slug, date, tags[] (DSC Program, Competition, Education Program, Tutorial), cover + alt, summary, author, body, relatedEvent?, ogImage?, ogImageAlt?, draft.

## departments

| Field | Notes |
| --- | --- |
| `name`, `slug`, `shortName?` | |
| `logo` + `logoAlt` | `TODO` until the files arrive |
| `description` | |
| `accent?` | Ocean neon tokens only |
| `order` | |
| `active` | current / retired (retired keeps its page for past generations) |

Known (confirm with the board): Executive, Education and Development, Creative and Media, Human Capital, Public Relation, Web Team (for `/about-site` credits); DPI and others TBC.

## people

One entry per person with a Profile: the Board, other Pengurus, Alumni, and anyone linked as a Committee member or author. Named `people`, not `members`, because "Member" is a Tier (see GLOSSARY.md). Their Profile URL is `/people/<slug>`.

| Field | Notes |
| --- | --- |
| `name`, `slug` | Slug matches old `/people/<name-slug>/` |
| `role`, `department` (relation), `generation` (e.g. Gen 5), `period` (e.g. 2026–2027) | |
| `history[]` | period, department, role |
| `photo` + `photoAlt` | Required alt |
| `bio?` | |
| `status` | current / alumni |
| `indexable` | Default **off** → page gets `noindex`; switch on for people with a bio and consent |
| `order` | |
| `contacts` | Toggle modules, below |

### Contact modules

Each is `{ enabled, ...fields }`. A button renders only when enabled **and** filled; the build fails clearly if enabled but empty. Links open with `rel="noopener noreferrer"`.

| Contact | Fields | Default | Link |
| --- | --- | --- | --- |
| Instagram | handle | On | `https://instagram.com/<handle>` |
| WhatsApp | number (international, digits only), message? | Off | `https://wa.me/<number>?text=<message>` |
| LINE | LINE ID | Off | `https://line.me/ti/p/~<id>` |

The contact list is a registry (key, label, icon, URL pattern) so LinkedIn, GitHub, email or portfolio can be added as one entry (LinkedIn suggested).

Privacy: "on" publishes the value to scrapers. WhatsApp/LINE only with consent (UU PDP), mainly for outward-facing roles (President, Public Relation, Community Collaboration, Competition). Hidden automatically when `status` is alumni unless re-enabled.

Profile pages also list the person's publications (via `authors`) and their committee record (via event Committee modules).

## testimonials

name, formerRole, period, currentRole, photo + alt, quote. Quotes only with the alumnus's consent; copy exactly as published.

## projects

title, slug, people[] (relations to `people`), date, type (competition / research / personal), result?, tags[], repoUrl?, demoUrl?, cover + alt, body, ogImage?, ogImageAlt?, draft. Detail page is a case study: problem, data, approach, result.

## publications

| Field | Type | Notes |
| --- | --- | --- |
| `title`, `slug` | text | Required |
| `type` | select | journal article, conference paper, preprint, research article, thesis summary |
| `authors[]` | list | Each: relation to `people` **or** external name + affiliation. Order matters. |
| `date` | date | |
| `abstract` | long text | Required |
| `keywords[]` | list | Filters |
| `venue?`, `doi?`, `externalUrl?` | text | |
| `pdf?` | file | In repo, ≤ 10 MB; empty when the publisher disallows self-archiving |
| `license` | select | CC BY 4.0 (default), CC BY-NC 4.0, all rights reserved |
| `relatedProject?` | relation → projects | |
| `cover?`, `ogImage?`, `ogImageAlt?` | image | |
| `featured` | toggle | Pins to top of `/research` |
| `draft` | toggle | Default on |
| `verification` | module | `verified` (default off), `verifiedBy` (DSC Research review / lecturer advisor / external peer-reviewed venue), `verifiedDate`, `verificationNote` (public, 1–2 lines). Build fails if `verified` without `verifiedBy` + `verifiedDate`. |
| `officialDetails?` | module | publisher, ISSN/ISBN, volume, issue, pages |

Badge text: "Verified by DSC Research" linking to `site.researchVerifyHelp`; otherwise "Unreviewed" with a note. Reviewer names and comments stay in the Sheet, never in the repo. Only accepted submissions enter the repo.

## assets

| Field | Notes |
| --- | --- |
| `title` | |
| `category` | Brand, Mascot, Templates, Photo archive, Documents, Partner logos, Other (list in `site.assetCategories`) |
| `description` | |
| `url` | Drive, Docs, Canva or Figma link; plain outbound link only |
| `access` | Public / Members (Google sign-in with the club group) |
| `owner` | A role, not a person |
| `format?` | SVG, PSD, PDF… |
| `lastChecked` | Date; older than 12 months → "may be out of date" label at build |
| `order`, `visible` | |

## site (single file)

tagline, vision, mission[], values[], benefits[], email, socials{}, campuses[], partners[], `joinUrl` (official BINUS registration), `joinRedirect` (default off), `joinSteps[]` (text + optional screenshot), `tiers[]` (name, description, requirement, apply method), `recruitmentOpen`, `contactEnquiryTypes[]`, contact form messages, default OG image, `assetsHelpText`, `assetCategories[]`, `webTeam[]` (generation, relations to `people`, role), `researchIntro`, `researchSubmitUrl`, `researchVerifyHelp`.

## Membership tiers

| Tier | Who can apply | How |
| --- | --- | --- |
| Member | Any BINUS student | Official BINUS site via `/join` (`site.joinUrl`) |
| Activist | Members | Club Google Form, as an `events` entry with `type: recruitment`, `tier: Activist` |
| Pengurus | Activists with ≥ 1 year as Activist | Same, `tier: Pengurus` |

Recruitment events use the Registration CTA module (form URL + deadline). `/join` and Home list recruitment events whose deadline hasn't passed, otherwise "No open recruitment right now" + Instagram link.

## Seed

Seed real content from [CONTENT-INVENTORY.md](CONTENT-INVENTORY.md) before building pages. Include edge-case fixtures: a person with no contacts, an event whose deadline has passed, an event with every optional module off, an event with many modules on, one flagship, one draft, an asset with a stale `lastChecked`, one sample draft article, one sample draft publication (one `people` author + one external author, DOI, no PDF).
