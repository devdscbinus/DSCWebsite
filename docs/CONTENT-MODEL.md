# Content model

Nine collections drive every page. Each has a zod schema in [`src/content.config.ts`](../src/content.config.ts) and a matching Sveltia collection in [`public/admin/config.yml`](../public/admin/config.yml) (D38; `tests/unit/cms-config.test.ts` fails when a collection, a top-level field or an event module type is missing on either side). A schema change updates this file, the CMS config and the seed in the same PR.

CMS conventions: new entries start as drafts; dates with a time are entered and saved in WIB (`+07:00`); images upload to `src/assets/<collection>/`, share images (`ogImage`) to `public/og/<collection>/`, event rules PDFs to `public/files/events/`, papers to `public/papers/`; slugs and file names are slugified to lowercase ASCII. Rules the CMS can't enforce (alt text, `TODO` in published entries, Tier, flagship theme, Profile-or-name) are shown as hints and fail the build.

General rules:

- One file per entry in `src/content/<collection>/`; the **file name is the slug** (no `slug` field). Markdown for events, articles, projects and publications; YAML for departments, people, testimonials, assets and `site/site.yaml`.
- Image fields are optional until photos exist; when an image is set, its alt text is **required** (the build fails otherwise). Pages fall back to a design-system placeholder, and OG images to the `site` default.
- `draft: true` entries are excluded from the build (`getPublished()` in `src/lib/content.ts`). Unknown facts are `TODO` with `draft: true`, never guessed: a published entry that still contains `TODO` anywhere fails the build.
- Slugs are lowercase-hyphenated, correctly spelled (`human-capital`), and reuse the old site's slug where one exists.
- Relations (department, person, project, event, article) are by slug, so renaming in the CMS updates everywhere. A relation to a slug that doesn't exist fails the build.
- Dates are ISO with the WIB offset when the time matters (`2026-10-10T19:00:00+07:00`); a bare date is midnight UTC.
- Select values in data are lowercase-hyphenated (`company-visit`, `journal-article`, `CC-BY-4.0`); the CMS shows the readable label.
- Every form URL (Google Forms, BINUS registration) lives in content, never in code.

## events

| Field | Type | Notes |
| --- | --- | --- |
| `title` | text | Slug = file name |
| `date`, `endDate?` | datetime (WIB) | `status` (upcoming / past) is derived at build time (`eventStatus()`); `endDate` ≥ `date` |
| `venue?`, `campus?` | text / select | Campuses: Alam Sutera, Kemanggisan |
| `type` | select | `workshop`, `seminar`, `company-visit`, `competition`, `leadership`, `social`, `pkm`, `recruitment`; `expo`, `outing` still to confirm (see inventory). Optional in drafts, required once published |
| `tier` | select, recruitment only | Activist / Pengurus. Required for `recruitment`, refused otherwise |
| `department?` | relation → departments | Department that runs it |
| `partners[]` | list | |
| `cover?` + `coverAlt` | image | Alt required when set; placeholder until photos exist |
| `summary`, `seoDescription?` | text | `seoDescription` ≤ 160 characters, falls back to `summary` |
| `body` | markdown | |
| `ogImage?` + `ogImageAlt` | path under `/og/` | See OG images below |
| `layout` | select | `standard` (default) / `flagship` |
| `theme?` | group, flagship only | `accent` (`neon-cyan`, `neon-ice`, `dabby-orange`, `dabby-amber`), `heroVariant` (image / video / gradient / interactive), `pattern` (none / grid / scanlines / dots), `fonts` (default / mono-display); `accent` maps to `--accent` (decoration only, see DESIGN.md). Refused on `standard` |
| `modules[]` | typed list | See Event modules |
| `oldPath?` | text | Old article path, for the redirect map |
| `draft` | toggle | Default off |

Preset drafts to duplicate: `_template-workshop`, `_template-competition`, `_template-seminar`, `_template-flagship` (in `src/content/events/`, `draft: true`, unknowns `TODO`; validated like any entry, never built).

Pages: `/events` and `/events/<slug>` (published only). A developer can replace one event's page with `src/components/event-pages/<slug>.astro` (gets `event` and `site`).

### Event modules

`modules` is a Sveltia list with variable `types` (the `type` key); each item has a `hidden` toggle (default off). One component per type in `src/components/event-modules/<Type>.astro`, joined by a registry map (`event-modules/index.ts`; `astro check` fails when a type has no component); validated by a zod discriminated union so a malformed or unknown module fails the build. Every image in a module needs its alt text.

| # | Type | `type` key | Main fields | Phase |
| --- | --- | --- | --- | --- |
| 1 | Hero | `hero` | variant (image / video / gradient / interactive), heading, subheading, buttons[] (label, url) | All |
| 2 | Announcement banner | `announcement` | text, link, tone (info / warning) | Before |
| 3 | Registration CTA | `registration` | formUrl, deadline, quota, feeText, buttonLabel, closedMessage; auto-closes after deadline (`isRegistrationOpen()`) | Before |
| 4 | Countdown | `countdown` | target (start / deadline; deadline needs a Registration CTA); runs in browser | Before |
| 5 | Overview | `overview` | body (rich text) | All |
| 6 | Highlights / benefits | `highlights` | items[] (icon, title, text) | Before |
| 7 | Who should join | `audience` | text, requirements[] | Before |
| 8 | Agenda | `agenda` | items[] (day, time, title, speaker, location) | Before / During |
| 9 | Speakers & mentors | `speakers` | people[] (name, title, organization, photo + photoAlt, linkedin, bio) | Before |
| 10 | Partners & sponsors | `partners` | partners[] (name, logo + logoAlt, url, tier) | All |
| 11 | Venue & map | `venue` | room, address, mapUrl, notes | Before |
| 12 | Competition timeline | `timeline` | stages[] (name, date, description) | Before |
| 13 | Prizes | `prizes` | prizes[] (rank, reward, note) | Before |
| 14 | Rules & guidebook | `rules` | body (rich text), files[] (label, PDF under `/files/`) | Before |
| 15 | Results & winners | `results` | winners[] (rank, team, members[], projectUrl) | After |
| 16 | Recap stats | `stats` | stats[] (value, label) | After |
| 17 | Photo gallery | `gallery` | images[] (file, alt, caption), layout (grid / masonry / carousel); upload size limit | After |
| 18 | Video | `video` | url, title, poster + posterAlt | All |
| 19 | Materials & resources | `materials` | items[] (label, url, kind: slides / code / dataset / recording / article / other) | After |
| 20 | Participant testimonials | `testimonials` | quotes[] (name, role, quote, photo + photoAlt) | After |
| 21 | Committee | `committee` | people[] (`person` relation to `people` **or** plain `name`, role, photo?); linked people get the event on their profile. Names need consent (UU PDP). | All |
| 22 | FAQ | `faq` | items[] (question, answer) | Before |
| 23 | Contact person | `contact` | people[] (name, role, email / instagram / whatsapp), at least one, in fallback order: the first is the main contact, the rest show under "If no reply" | Before |
| 24 | Social embed | `social-embed` | post url (Instagram / TikTok) | All |
| 25 | Related | `related` | events[], articles[] (relations) | After |
| 26 | Interactive showpiece | `showpiece` | component (PascalCase name registered in `src/components/showpieces/index.ts`; an unknown name fails the build), props[] (key, value) | All |
| 27 | Custom section | `custom` | heading, body (rich text), image + imageAlt, alignment (left / right / center) | All |

Rendering notes: rich-text fields in modules use a small safe Markdown subset (`src/lib/markdown.ts`: paragraphs, lists, `###` headings, bold, italic, code, links). Hero `video` and `interactive` variants draw the gradient until the hero gets a source field. Video and Social embed render as outbound links, not players or embeds (no third-party scripts). Highlights' `icon` is not shown until an icon set is chosen. Committee names are plain text until Profiles exist; Related articles are plain text until `/articles` exists.

### OG images (events, articles, projects, publications)

- `ogImage` (optional; a path such as `/og/events/<slug>.jpg`) + `ogImageAlt` (required when set). 1200×630, JPG or PNG, ideally < 300 KB. Not WebP; make sure the uploader's WebP optimization skips this field.
- Stored in a dedicated folder, e.g. `public/og/events/<slug>.jpg`, served as-is (not through `<Image>`).
- Meta: absolute `og:image` / `twitter:image`, plus `og:image:width`, `og:image:height`, `og:image:alt`.
- Fallback: ogImage → cover → `site` default OG image.
- Replacing: upload under a new filename (`<slug>-v2.jpg`) to bust platform caches.

## articles

title, date, tags[] (DSC Program, Competition, Education Program, Tutorial), cover? + coverAlt, summary, author (relation → `people`), body, relatedEvent?, ogImage?, ogImageAlt?, draft.

## departments

| Field | Notes |
| --- | --- |
| `name`, `shortName?` | Slug = file name |
| `logo?` + `logoAlt` | Empty until the files arrive |
| `description?` | Empty until the board writes it |
| `accent?` | Ocean neon tokens only: `neon-cyan`, `neon-ice`, `dabby-orange`, `dabby-amber` |
| `order` | |
| `active` | `true` = current, `false` = retired (retired keeps its page for past generations) |

Known (confirm with the board): Executive, Education and Development, Creative and Media, Human Capital, Public Relation, Web Team (for `/about-site` credits); DPI and others TBC.

## people

One entry per person with a Profile: the Board, other Pengurus, Alumni, and anyone linked as a Committee member or author. Named `people`, not `members`, because "Member" is a Tier (see GLOSSARY.md). Their Profile URL is `/people/<slug>`.

| Field | Notes |
| --- | --- |
| `name` | Slug = file name, matching old `/people/<name-slug>/` |
| `role`, `department?` (relation), `generation?` (e.g. Gen 5), `period?` (e.g. 2026–2027) | Generation and period stay empty until the board confirms them |
| `history[]` | period, department, role |
| `photo?` + `photoAlt` | Alt required when set |
| `bio?` | |
| `status` | current / alumni |
| `indexable` | Default **off** → page gets `noindex`; switch on for people with a bio and consent |
| `order` | |
| `contacts` | Toggle modules, below |

### Contact modules

Each is `{ enabled, ...fields }`. A button renders only when enabled **and** filled; the build fails clearly if enabled but empty. An entry without a `contacts` block has every contact off; "Default" below is the CMS form default for new entries. Links open with `rel="noopener noreferrer"`.

| Contact | Fields | Default | Link |
| --- | --- | --- | --- |
| Instagram | handle (no @ or URL) | On | `https://instagram.com/<handle>` |
| WhatsApp | number (international, digits only), message?, keepForAlumni? | Off | `https://wa.me/<number>?text=<message>` |
| LINE | LINE ID, keepForAlumni? | Off | `https://line.me/ti/p/~<id>` |

The contact list is a registry (key, label, icon, URL pattern) so LinkedIn, GitHub, email or portfolio can be added as one entry (LinkedIn suggested).

Privacy: "on" publishes the value to scrapers. WhatsApp/LINE only with consent (UU PDP), mainly for outward-facing roles (President, Public Relation, Community Collaboration, Competition). Hidden automatically when `status` is alumni unless re-enabled with `keepForAlumni` (a boolean on the WhatsApp and LINE contacts, default off, only with consent). Instagram is not affected.

Profile pages also list the person's publications (via `authors`) and their committee record (via event Committee modules).

## testimonials

name, formerRole, period, currentRole, photo? + photoAlt, quote, order, draft. Quotes only with the alumnus's consent; copy exactly as published. Seeded as drafts until the full quotes are copied.

## projects

title, people[] (relations to `people`), date, type (competition / research / personal), result?, tags[], repoUrl?, demoUrl?, cover? + coverAlt, summary, body, ogImage?, ogImageAlt?, draft. Detail page is a case study: problem, data, approach, result. The body holds them as `##` headings (`## The problem`, `## The data`, `## Our approach`, `## The result`); the page numbers every `##` and lists them in its side panel. Featured on `/projects` is the newest project with a `result` (D32).

## publications

| Field | Type | Notes |
| --- | --- | --- |
| `title` | text | Required; slug = file name |
| `type` | select | `journal-article`, `conference-paper`, `preprint`, `research-article`, `thesis-summary` |
| `authors[]` | list | Each: `person` (relation to `people`) **or** external `name` + `affiliation`. Order matters. At least one |
| `date` | date | |
| `abstract` | long text | Required |
| `keywords[]` | list | Filters |
| `venue?`, `doi?`, `externalUrl?` | text | `doi` bare (`10.1234/abcd`), without `https://doi.org/` |
| `pdf?` | file | In `public/papers/`, ≤ 10 MB; empty when the publisher disallows self-archiving |
| `license` | select | `CC-BY-4.0` (default), `CC-BY-NC-4.0`, `all-rights-reserved` |
| `relatedProject?` | relation → projects | |
| `cover?`, `ogImage?`, `ogImageAlt?` | image | |
| `featured` | toggle | Pins to top of `/research` |
| `draft` | toggle | Default on |
| `verification` | module | `verified` (default off), `verifiedBy` (`dsc-research` / `lecturer-advisor` / `external-peer-review`), `verifiedDate`, `verificationNote` (public, 1–2 lines). Build fails if `verified` without `verifiedBy` + `verifiedDate`. |
| `officialDetails?` | module | publisher, ISSN/ISBN, volume, issue, pages |

Badge text: "Verified by DSC Research" linking to `site.researchVerifyHelp` (a URL or site path; anything else falls back to `/research#how-we-verify`); otherwise "Unreviewed" with a note. `/research` shows the PUBLISH button only when `site.researchSubmitUrl` is set ("Submissions open soon" otherwise) and uses `site.researchIntro` as its lead when set. Keyword links use `/research#keyword-<slug>`, which preselects that keyword filter. Reviewer names and comments stay in the Sheet, never in the repo. Only accepted submissions enter the repo.

## assets

| Field | Notes |
| --- | --- |
| `title` | |
| `category` | Brand, Mascot, Templates, Photo archive, Documents, Partner logos, Other (list in `site.assetCategories`) |
| `description` | |
| `url?` | Drive, Docs, Canva or Figma link; plain outbound link only. Required when `visible` |
| `access` | `public` / `members` (default; Google sign-in with the club group) |
| `owner` | A role, not a person |
| `format?` | SVG, PSD, PDF… |
| `lastChecked?` | Date; missing or older than 12 months → "may be out of date" label at build (`isAssetStale()` in `src/lib/assets.ts`) |
| `order`, `visible` | Seeded entries stay hidden until their links exist |

## site (single file)

`src/content/site/site.yaml`, read with `getSite()`: tagline, `heroText` (Home hero subtext and statement), `founded` (year, e.g. 2022), vision, mission[], values[], benefits[] (title, description), email, socials{instagram, tiktok, youtube, linkedin}, campuses[], partners[], `joinUrl` (official BINUS registration), `joinRedirect` (default off), `joinSteps[]` (text; optional screenshot later), `joinFaq[]` (question, answer; `/join` leaves the FAQ out while empty), `tiers[]` (exactly Member, Activist, Pengurus: name, requirement, applyMethod), `recruitmentOpen`, `contactEnquiryTypes[]`, `contactMessages` (success, error), `turnstileSiteKey?` (public key for the `/contact` widget; unset → email instead of the form), `analyticsToken?` (public Cloudflare Web Analytics token; unset → no beacon), `defaultOgImage?` + `defaultOgImageAlt`, `assetsHelpText?`, `assetCategories[]`, `webTeam[]` (generation, relations to `people`, role), `researchIntro?`, `researchSubmitUrl?`, `researchVerifyHelp?`, `repoUrl?` (public GitHub repository; `/about-site` links its code and `/issues/new`).

## Membership tiers

| Tier | Who can apply | How |
| --- | --- | --- |
| Member | Any BINUS student | Official BINUS site via `/join` (`site.joinUrl`) |
| Activist | Members | Club Google Form, as an `events` entry with `type: recruitment`, `tier: Activist` |
| Pengurus | Activists with ≥ 1 year as Activist | Same, `tier: Pengurus` |

Recruitment events use the Registration CTA module (form URL + deadline). `/join` and Home list recruitment events whose deadline hasn't passed, otherwise "No open recruitment right now" + Instagram link.

## Seed

Seed real content from [CONTENT-INVENTORY.md](CONTENT-INVENTORY.md) before building pages:

- `site`, the six known departments and the 16 board members (contacts off, `indexable` off, grouping inferred, generation and period empty).
- All 27 old events as drafts: real title, old-article date (approximate ones marked), guessed type and `oldPath`, with `TODO` summary and body until organizers confirm the type and the recap is copied.
- Migration slice (#19) added the three posts the first read missed (Rumpun Day of Penalaran 2026, DSCO 2026 Participation, DSC x Hactiv8; the events are now published with the old article's facts) and the missing board member Callista Gianna Then. Old URLs: [REDIRECTS.md](REDIRECTS.md).
- The five alumni testimonials as drafts (quotes not yet copied, consent not yet checked).
- The ten asset entries, hidden until their links exist.

Edge-case fixtures are **fictional** and live in `src/content/<collection>/_fixtures/` (file names start with `sample-`). They load in `astro dev` and when `DSC_FIXTURES=1` (CI, e2e, Lighthouse), never in the production build, and a real entry may not reference one. They cover: a person with no contacts, an alumnus with Instagram on, an event whose deadline has passed, an event with every optional field and module off, a flagship with every module type on, an open Activist recruitment, a draft event, a visible asset with a stale `lastChecked`, three published projects (competition with a result, research, personal), a draft project, a published testimonial, four published articles for `/articles` (one with a cover, a related event and three sections; one by an alumnus with no headings or event; one with two tags; the oldest) and one draft article, one draft publication (one `people` author + one external author, DOI, no PDF), and four published publications for `/research` (a featured journal article verified by external review with official details; an unreviewed preprint with an external link only; a research article verified by DSC Research with a related project; a 2025 conference paper by external authors only). No fixture has a PDF.
