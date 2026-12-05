# DSC BINUS Website — Plan & Content Inventory

Nov 25, 2026 · Orlando Diamond Prasetyo&#32;

## Overview

Goal: move the Data Science Club (DSC) BINUS website off the university subpage and onto its own domain, planned as dscbinus.com. The main reason is better search visibility. The new site will be static, in English, hosted on Cloudflare Pages and editable by non-developers.

- **Current site:** [student-activity.binus.ac.id/datascienceclub](https://student-activity.binus.ac.id/datascienceclub/), a WordPress subpage on the BINUS student-activity platform.
- **Language:** English only.
- **Hosting:** Cloudflare Pages, deployed from a GitHub organization. Both are registered to a club account, as is the domain registrar. Cloudflare has no one-seat limit, deploys organization repos, and also hosts the Sveltia login Worker and the contact route. It now recommends Workers with static assets for new projects, so check which one the dashboard offers at setup.
- **Club account (decided):** `dev.dsc@gmail.com`. The club's main Gmail, `dsc@gmail.com`, is out of storage, so all website services use this dedicated account: GitHub org, Cloudflare, registrar and DNS, Resend, Turnstile, Search Console, the password manager, the Google Group, and the Drive folders and Forms for the website and research submissions. Wherever this doc says "club account" or "club email", it means this address. Its own 15 GB covers the research uploads, separate from the main account. Turn on 2FA, keep the recovery codes in the password manager, and record it in the restricted handover note.
- **Framework (decided):** Astro with plain HTML, CSS and JS. No UI framework unless one interactive piece really needs it.&#32;
- **CMS (decided):** Sveltia CMS.
- **Images (decided):** stored in the repo and optimized by Astro's built-in image pipeline.
- **Forms (decided):** Google Forms, linked out, for event registration and recruitment. Contact and partnership use a Cloudflare Pages Function that emails the club's official address.
- **Analytics (decided):** Cloudflare Web Analytics.
- **Events (decided):** one event template with on/off modules. Flagship events get extra theming for editors and a code escape hatch for developers.
- **Join page (decided):** our own `/join` page stays for SEO, but registration happens only on the official BINUS student-activity site (confirmed December 2026). The page's register button sends visitors to that official URL, which is set in Sveltia CMS (`site.joinUrl`). No bot or auto-fill of the BINUS form.
- **Budget:** free tools wherever possible. The only expected cost is the domain.
- **Status:** still testing Cloudflare Pages and GitHub. Nothing is committed yet.

### Join flow

**Decision:** registration for new members happens only on the official BINUS site. `/join` remains a full page on our domain (benefits, divisions, timeline, FAQ, testimonials) so it keeps its search value, and its register button opens the official form.

- **CMS settings (in `site`):** `joinUrl` holds the official BINUS registration link. `joinSteps[]` holds a short guide (log in, find DSC, fill the form), with optional screenshots. `recruitmentOpen` switches the button to "Registration closed" between intakes.
- **`joinRedirect` toggle, off by default.** When on, visiting `/join` sends people straight to `joinUrl` instead of showing the page. That loses the page's SEO value and its guide, so keep it for short periods only, such as during a recruitment push. On a static site the redirect is done at build time, so a change needs a rebuild, which Sveltia's save triggers.
- **Link behavior:** the button opens the official site with `rel="noopener"`, and click counts come from Cloudflare Web Analytics (to check in the prototype: it may count page views only, so visits to /join would stand in for clicks).
- **Not doing:** a bot or script that fills the BINUS form. It would need members' BINUS logins, can break on any form change or CAPTCHA, likely breaks the campus system's terms, and could put a member's official registration in doubt.
- **Optional later:** a short club Google Form after official registration for data BINUS does not collect (preferred division, interests). It must be labelled as a follow-up, never as the registration.

### Membership tiers and recruitment

DSC has three tiers, each a step up from the one before:

| Tier | Who can apply | How to apply |
| --- | --- | --- |
| Member | Any BINUS student | Official BINUS site, through `/join` (see Join flow) |
| Activist | Members | Club Google Form, opened as a recruitment event |
| Pengurus | Activists with at least one year as an Activist | Club Google Form, opened as a recruitment event |

**Decision:** Activist and Pengurus intakes are entries in the `events` collection with type `recruitment` and a `tier` field (Activist or Pengurus). Each one uses the Registration CTA module for its Google Form link and deadline, so the button closes on its own and every past intake stays in the events archive. These forms do not go through BINUS.

- **`/join` becomes the tier overview:** the three tiers side by side with what each involves and its requirement. Member gets the BINUS register button. Activist and Pengurus get an "Open recruitment" block that lists recruitment events whose deadline hasn't passed, or a "No open recruitment right now" message linking to Instagram.
- **Home page** shows the same block while a recruitment is open.
- **Requirements on every form:** the event page and the form both state the requirement. The form asks for proof the site cannot check: the Member registration (NIM, intake period) for Activist, and the Activist period for Pengurus. The recruitment committee verifies it in the Sheet.
- **Committee history as evidence:** each event's Committee module lists its organizers. When an organizer is linked to a `members` entry, the build collects every event they served on, so the recruitment committee can look up an applicant's committee record (and its dates) on their profile or by searching the CMS. It supports the check, it does not replace it: committee duty is not the same as Activist status, events before the new site have no records, and plain-name entries are not linked. The Activist start date still comes from the club's own records.
- **Privacy:** listing someone as an organizer makes their name public, so ask for consent first (UU PDP). Organizers who don't want to appear can be left off the public list and recorded only in the Sheet.
- **Content fields:** `tier` on recruitment events; `site.tiers[]` (name, description, requirement, apply method) so the board can edit tier text in the CMS.

## Tech stack

The recommendation is Astro plus a git-based CMS, deployed as static HTML on Cloudflare Pages. It costs nothing to run and needs no server or database.

| Layer | Choice | Why | Watch out for |
| --- | --- | --- | --- |
| Framework | Astro, with plain HTML, CSS and JS | Outputs plain HTML, which is fast and SEO-friendly. Content collections give each content type a schema. Interactivity comes from CSS animations, View Transitions, canvas/WebGL and small `<script>` tags. | Keep the site static. Only the contact endpoint runs on demand. Add a framework island (React or Svelte) only for one complex, stateful widget. |
| Content | Markdown/MDX + YAML in the repo | Versioned and reviewable | Editors need GitHub accounts with write access to the repo |
| CMS | **Sveltia CMS** | A rewrite of Netlify/Decap CMS that reads the same config format. Lighter, fixes many Decap issues and has a built-in image optimizer. | Still pre-1.0: pin the version and read the release notes before upgrading. Login needs a GitHub OAuth handler. |
| Styling | Plain CSS with custom properties (design tokens) | No build dependency. Flagship themes swap token values. | Agree on tokens (colors, type, spacing) before building components |
| Hosting | Cloudflare Pages (free plan) | Git push deploys, preview URLs for each change | The free plan has 500 builds a month, unlimited seats and bandwidth, and 100 custom domains per project. Read Cloudflare's terms once for any non-commercial limit before committing. Cloudflare now points new projects to Workers with static assets, so use whichever the dashboard recommends at setup. |
| Repo | GitHub organization owned by the club | Survives committee handovers | Keep at least two owners at all times |
| Images | **In the repo, optimized by Astro `<Image>` / `<Picture>`** | Responsive sizes and WebP/AVIF generated at build time, nothing external to manage | Compress before committing. Aim for about 300–500 KB per photo, and never commit raw videos. |
| Event & recruitment forms | **Google Forms, linked out** | No auth or database to maintain | Store every form URL in the CMS, never in code |
| Contact & partnership form | **Cloudflare Pages Function + Resend** | Sends to the club's official email (see Contact and partnership form) | Free plan is capped at 100 emails/day |
| Search | Pagefind | Static search index built at deploy time | Only worth it once there are many articles |
| SEO | `@astrojs/sitemap`, canonical URLs, Open Graph tags, Organization + Event JSON-LD | Covers the technical SEO basics | Set it up before launch, not after |
| Analytics | **Cloudflare Web Analytics** | Built in, no cookie banner | Free, cookie-free and built into Cloudflare. Check its data retention, and whether it counts custom events such as outbound clicks, before relying on it. |

## Registration forms

**Decision:** event registration and recruitment use Google Forms, linked from the site, not a custom form on the website. Google Forms writes responses straight into a linked Google Sheet, which is the most reliable way to get clean data into a spreadsheet, and it handles registration spikes without any code for us to maintain.

### Why not a custom form

A custom form that writes to Sheets through the Google API needs a service account, an API key stored in Cloudflare, validation, anti-spam and error handling. During a recruitment opening, hundreds of people may submit at once, and then the club's own code is the weak point. It also makes the website the collector of personal data, and every handover then has to cover that code. Reconsider only if the club needs something Google Forms can't do: a registration embedded in the page with the site's own look, one registration per student ID, automatic confirmation emails or QR tickets, per-session quotas, or payments. If that happens, reuse the contact form pattern (Astro API route, validation, Turnstile, rate limit).

### Closing a form automatically

Google Forms can now [stop accepting responses on a set date and time, or after a set number of responses](https://workspaceupdates.googleblog.com/2026/01/forms-stop-collecting-responses.html). In the form, open Publish, then "Set close date or response limit". The feature rolled out gradually, so check that the menu exists in the club account. Set the time in WIB.

The site and the form agree through the CMS: the event's Registration CTA module (and the `/join` page) store the form URL and the `deadline`. After the deadline the site shows "Registration closed" instead of the button. The form's own close date is the real enforcement, so a forgotten CMS date can't reopen registration.

### Keeping the data reliable

- **Link every form to a Sheet** (Responses, then Link to Sheets), in a spreadsheet owned by the club account. One form and one spreadsheet per event or recruitment round.
- **Never edit the raw responses tab.** Do sorting, filtering and reports in separate tabs that read from it (`QUERY`, `FILTER` or `IMPORTRANGE`), so new responses never overwrite your work.
- **Treat questions like database columns.** Write the question titles once and don't rename them after responses start. Renaming changes the column header, and any sheet formula that refers to it breaks. Adding a question appends a column at the end. Deleting one leaves its old column behind.
- **Don't unlink and relink a form midway.** It creates a new responses tab and splits the data.
- **Make the data clean at the source:** required fields, dropdowns for campus, faculty or program and division, and response validation for email, phone and student ID (a regular expression with a clear error message).
- **Collect only what's needed.** Every extra field is more personal data to protect under UU PDP. Add a short consent line about how the data is used, and decide when responses get deleted.
- **Limit who can open the Sheet** to the committee that needs it, and use the club account as owner.
- **Start from a template.** Keep one master form per type (event registration, recruitment), copy it for each event, and record the sheet's link in the event's CMS entry.

### Known limits

- Google Forms limits what you can customize: styling, per-session quotas and duplicate checks are weak or missing.
- File uploads in a form require respondents to sign in with a Google account and count against the owner's Drive storage.
- Editing a form after responses start is where most data problems come from, so freeze the questions before sharing the link.

## Contact and partnership form

Use one Astro API route on Cloudflare Pages that sends each submission through Resend to the club's official email. Everything else on the site stays static.

- **How it works:** a styled HTML form on `/contact` posts to `src/pages/api/contact.ts`. That route sets `export const prerender = false` and runs through the `@astrojs/cloudflare` adapter. It validates the input and calls the Resend API.
- **Why Resend:** the free plan allows 100 emails/day and 3,000/month ([Resend limits](https://resend.com/docs/knowledge-base/account-quotas-and-limits)). It has a simple HTTP API and doesn't need the club Gmail password stored anywhere.
- **Domain step:** for production, verify the club's new domain in Resend by adding its DNS records. Until the domain exists, test with Resend's sandbox sender. Register the Resend account with the club email, because, as far as I know, the sandbox only delivers to the account owner's address.
- **Fields:** name, email, organization, enquiry type (General / Partnership / Sponsorship / Media / Speaker), message, plus a hidden honeypot field.
- **Email format:** subject `[DSC Website] <type> from <organization>`, with **Reply-To** set to the sender, so the PR team can reply straight from Gmail.
- **Spam and abuse:** honeypot field, Cloudflare Turnstile (free CAPTCHA alternative), server-side validation with zod and length limits, and a per-IP rate limit.
- **Configuration, not hardcoding:** `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` and `TURNSTILE_SECRET` live in Cloudflare environment variables and secrets. Enquiry types and the success and error messages are editable in the CMS `site` settings.
- **Fallback:** if Resend won't work for you, use Nodemailer with a Gmail app password on the club account. It needs no domain, but the club Gmail must have 2FA turned on, and you're storing a Gmail credential in Cloudflare.

## SEO and domain migration

A new domain starts with no search reputation, while binus.ac.id already has a strong one. Moving will only pay off for SEO if the old page points people and search engines to the new domain.

1. **Redirect or link from the old page.** Ask the student-activity admins for a 301 redirect from `/datascienceclub/` to the new domain. If that's not possible, ask for a prominent link on the old homepage. Without one of these, the old page may outrank the new site for searches like "data science club binus" for months.
2. **Redirect old URLs one to one where you can.** The current site uses date-based article URLs (`/2026/10/10/<slug>/`) and `/gallery/<slug>/`. Keep the same slugs on the new site so each old URL can map to its new page.
3. **Spread the new domain.** Put it in the Instagram, TikTok, YouTube and LinkedIn bios and email signatures. Ask partner organizations (for example Ureeka, and companies you've visited) to link to it.
4. **Google Search Console on day one.** Verify the domain, submit the sitemap and watch which pages get indexed.
5. **On-page basics.** Give every page a unique `<title>` and meta description, Open Graph images (so shared links look good on Instagram and WhatsApp), and Organization + Event structured data. Use descriptive image alt text and fast pages (Astro handles that by default).
6. **Content is the long-term lever.** Event recaps and technical articles (workshop write-ups, competition results) are what will rank beyond the club's name.

## Sitemap

The new site has seven pages plus the detail pages each collection generates. Gallery merges into Events, and Projects is new.

| Page | URL | Contents | Replaces on current site |
| --- | --- | --- | --- |
| Home | `/` | Hero + Join CTA, short about, benefits teaser, upcoming and recent events, latest articles, alumni testimonials, social links | Homepage |
| About | `/about` | Who DSC is (founded 2022), vision & mission, values, campuses (Alam Sutera, Kemanggisan), partners | About Us, Vision & Mission |
| Events | `/events`, `/events/<slug>` | Upcoming and past events. Each detail page has the description, date, venue, partner, recap and photo gallery. | Gallery + event-type news posts |
| Articles | `/articles`, `/articles/<slug>` | Blog with tags: DSC Program, Competition, Education Program, Tutorial | News & Articles |
| Team | `/team`, `/team/<department>` | `/team`: all departments (logo and name) plus the core board. `/team/<department>` (e.g. `/team/human-capital`): the department's logo, description, head, current members, past generations and the events it runs. Member cards link to `/members/<slug>`. | People |
| Member profiles | /members/\<slug> | One page per person, kept for life: current role and department, department and role history by period, bio and contact toggles (see Member profile pages). | People profile pages |
| Projects (new) | `/projects`, `/projects/<slug>` | Member projects, competition results (e.g. Satria Data), research. Links to GitHub, Colab, Streamlit or HF Spaces demos. | Nothing yet |
| Research (new) | /research, /research/\<slug> | Papers and research articles by DSC Research members, with a submit button to the Google Form. Published by the Head of Research through the CMS (see Research publications). | Nothing yet |
| Join | `/join` | Eight benefits, who can join, recruitment timeline, registration button (URL set in the CMS), FAQ, plus a "Once you're in" block linking to Digital assets. The register button links to the official BINUS registration (URL set in the CMS), plus a short step-by-step guide to that form. | Join Us button + benefits section |
| Contact | footer + `/contact` | Email, socials, campuses, partnership enquiries | Contact Us |
| Digital assets | /assets (footer, Join page) | Catalog of the club's shared files, grouped by category, linking out to Google Drive. Managed in the CMS. noindex. | Nothing yet |
| About this site | /about-site (footer) | How the site is built, the web team of each generation, how to report a problem | Nothing yet |

**Decision (December 2026):** each department has its own page at `/team/<department>`, and each person has one profile at `/members/<slug>`, not nested under a department. People change departments between periods and become alumni, so a flat profile URL never breaks and keeps its search value; the department history is shown on the page instead. Departments stay under `/team/` rather than the site root so they can't clash with pages like `/events` or `/research`, and members sit under `/members/` so a person's slug can't clash with a department's. Contact links on profiles are controlled by on/off toggles in the CMS (see Member profile pages).

Footer links: Digital assets, About this site, Contact, the social links and the BINUS links.

## Colors and design

**Decision (December 2026):** the site follows the [DSC BINUS design system](https://claude.ai/artifact/9EjddNo9PM7R542cSmcCcW) ("Ocean neon", from Home option C). It replaces the earlier Obsidian Terminal palette. The design system is the source of truth: its `tokens.json` becomes the CSS custom properties in `src/styles/tokens.css`, its README becomes `docs/DESIGN.md`, and this section only summarizes it. Flagship event themes swap token values, nothing else.

### Design direction

| Question | Your answer |
| --- | --- |
| Mood in 3 words | Thrilling, Exciting, Professional |
| Reference sites you like (links) | <https://bncc.net/>\
<https://graphify.com/>\
<https://jeppesen.dev/> |
| Light, dark, or both? Which is the default? | Dark is the default. And dark only |
| Overall style (flat, glassy, brutalist, editorial, playful…) | Editorial and simple: short headlines, little copy, no filler text. Glass panels over an ocean-blue gradient, with neon used as light, not paint. |
| Corners (sharp, slightly rounded, pill) | Sharp |
| Density (airy or compact) | Airy and spaced out: generous whitespace between sections and around content. |
| Hero concept for the Home page | Giant neon D S C letters with the spaced subtitle DATA SCIENCE CLUB · BINUS, a live data network behind them, and a cycling line ("We \[learn \| build \| compete \| connect \| grow\] with data."). "Build The Future With Data Science" can still be the headline. |
| Logo usage rules (clear space, minimum size, on dark and light) | Use `dsc-logo-dark.png` straight on the ocean with no plate: 44px tall in the header, 28px once the header floats. The original navy logo is for light grounds only. |
| Mascot usage (where it appears, poses, how often) | Hologram Dabby (`dsc-mascot-dabby-hologram.png`) floats beside the content, follows the scroll from section to section, says one short line per section in a speech bubble, and reacts when poked. At most 96px wide, kept to the edges, never over a headline or button. Orange (`dabby-orange`, `dabby-amber`) belongs to Dabby alone. |
| Photo style (candid, staged, duotone, framed…) | Many are staged formal portraits of board leaders. But some are candid (For example the alumni testimonials) and some group photos from events. |
| Icons and illustrations (line, filled, custom) | No icon set chosen yet. Use typographic arrows (→ ←), square marks for status and bullets, and the network's node shapes in legends. Pick a line icon set before adding one; no emoji. |
| Motion level (calm, moderate, showy) | Showy: motion is the brand, but smooth, never jittery. See Motion below. Everything turns off under `prefers-reduced-motion`. |

### Color palette

One theme only (Ocean neon). Every page runs a vertical gradient from `surface-ocean` to `surface-deep` to `surface-deeper` at the footer.

| Token | Value | Used for |
| --- | --- | --- |
| `surface-ocean` | `#0f6c9c` | Top of the page gradient and base of every section |
| `surface-deep` | `#0b5684` | Middle of the gradient, body background |
| `surface-deeper` | `#083f63` | Footer and floating layers (hover previews, Dabby's bubble, code blocks) |
| `surface-raised` | `#1a77a3` | Photo placeholder gradient only |
| `surface-glass` | `rgba(246, 255, 255, 0.05)` | Glass panels with a 6px backdrop blur |
| `surface-hover` | `rgba(246, 255, 255, 0.08)` | Hovered rows and ghost buttons |
| `text-primary` | `#f6ffff` | Headlines, active states, primary button fill, focus outline |
| `text-secondary` | `#d6f3ff` | Running copy and leads |
| `text-muted` | `#c2eaf8` | Uppercase labels and metadata (small labels only on `surface-ocean`) |
| `neon-cyan` | `#22d3ee` | Glows, cursor ring, progress bar, focus halo; text only at 24px and up |
| `neon-ice` | `#67e8f9` | Inner neon halo and hover glows |
| `line-subtle` / `line-strong` | white-cyan at 24% / 35% | Decorative hairlines and dividers |
| `line-control` | `rgba(246, 255, 255, 0.7)` | Edges of controls at rest |
| `on-light` | `#083f63` | Ink on the white primary button |
| `dabby-orange` / `dabby-amber` | `#ff9f1c` / `#ffc478` | Dabby only, decorative, never text |
| `status-error` | `#ffe1e6` | Errors and "Registration closed", always stated in words |

The design system has no success or warning color: states are written in words ("Registration open", "Closing soon") instead. Shadows (`glow-sm` to `glow-lg`, `glow-panel`, `focus-halo`, `neon-text`, `legible-text`) are tokens too; take them from `tokens.json`.

Flagship events: preset themes may swap surface and neon token values (name + values), but keep the text contrast pairs above and leave orange to Dabby. None are defined yet.

### Typography

| Role | Font | Weight | Sizes (desktop / under 640px) |
| --- | --- | --- | --- |
| Hero mark | Space Grotesk | 600 | `display-mark` 21vw (300px at 1440 wide), always neon |
| Display | Space Grotesk | 600–700 | `display-xl` 128px / 56px; `display-outline` (EVENTS, JOIN) min(13vw, 17vh), outlined, uppercase |
| Headlines | Space Grotesk | 500–600 | `headline-xl` 70 / 32px, `headline-lg` 48px, `headline-md` 34px, `headline-sm` 22px |
| Figures | Space Grotesk | 600 | `figure-xl` 96px, tabular numerals, counts up |
| Body | Space Grotesk | 400 | `body-lg` 20/30, `body-cycle` 22/30, `body-md` 17/28, `body-sm` 15/22; lines near 38rem |
| UI and labels | Space Grotesk | 500–600 | `ui-md` 16px buttons, `ui-sm` 13px nav; `label-md` 12px, `label-sm` 11px, `label-wide` 15px; uppercase, wide tracking |
| Code | JetBrains Mono | 400 | `code-md` 14/24, `code-sm` 13/22; code only |

Both fonts are self-hosted as variable `woff2` files (latin and latin-ext), which the design system already includes. Both are under the SIL Open Font License; confirm once at the source.

Self-host the font files in the repo instead of loading them from a third-party CDN. It's faster and avoids sending visitor data to another party.

### Layout and components

- **Page width and grid:** outer margin 3rem desktop, 2rem tablet, 1.25rem mobile; gutters 2rem, 1.5rem and 1rem. The home runs full-bleed inside the margin; long pages (articles, research) cap at 1200px, prose at 38rem.
- **Spacing scale:** `space-xs` 0.5rem, `space-sm` 1rem, `space-md` 1.5rem, `space-lg` 2.5rem, `space-xl` 4rem, `space-2xl` 6rem, `space-3xl` 9rem (section padding on desktop). Sections are separated by space and `line-strong` hairlines, not boxes.
- **Corners:** `radius-0` everywhere; only the cursor, network nodes and legend dots are round.
- **Header and navigation:** always on screen. Over the hero: logo, uppercase `ui-sm` links and a small "Join us" button. After the hero it floats as text only with `legible-text` shadows, a thin `glow-sm` progress bar along the top and, on wide screens, square section dots at the right edge.
- **Buttons:** primary is a solid `text-primary` block with `on-light` ink and `glow-lg` on hover; outlined and ghost buttons use `line-control` and `surface-hover`. Buttons drift toward the cursor (magnetic). Disabled state is not defined yet.
- **Cards and panels:** `surface-glass` with a 6px blur and a `line-strong` border; on hover a `text-primary` border and `glow-panel`, with a slight tilt and glare. Photos sit square in a `line-strong` frame and unclip from the bottom.
- **Footer:** sits on `surface-deeper` at the bottom of the gradient. Its layout is not defined yet.
- **Components:** `Button`, `Chip`, `Input`, `Card`, `Table`, `Checkbox`, `Radio`, `CodeBlock`, `Reveal`, `Stats`, plus the `.dsc-neon` and `.dsc-label` classes. The design system's bundle is built on React 18, but the site stack is plain Astro HTML/CSS/JS, so rebuild them as Astro components from the tokens and `bundle.css` rather than shipping React.

### Motion

- **One loop:** scroll and cursor effects run from a single animation-frame loop with smoothed scroll (lerp about 0.12). Measure layout on load, resize and font load only, and animate only transform, opacity, color and shadows.
- **Entrances:** headlines rise letter by letter (`ease-char`, about 40ms per letter), labels scramble in, numbers count up, lines draw across, photos unclip, other blocks use `Reveal`. Stagger 80–140ms; each plays once.
- **Pinned scenes on Home:** the statement (words light up one by one), the featured events (cards slide and stop on each), and the join call (JOIN scales up).
- **Cursor (fine pointers only):** a 44px glowing ring that grows to a 96px disc labelled VIEW, OPEN or POKE over links; hero letters tilt toward it. Touch screens get none of this.
- **Page changes:** a deep-blue wipe (`duration-wipe`, 700ms) between pages; a short D S C loader with a 000–100 counter on the home page only.
- **Ambient:** a faint cyan spotlight following the cursor and a large atom outline rotating at 16% opacity.
- **Durations and easing** come from tokens: `duration-fast` 250ms to `duration-slower` 1300ms; `ease-out`, `ease-in-out`, `ease-char`, `ease-spring`.
- **Reduced motion:** under `prefers-reduced-motion`, everything shows at once: no pins, cursor, counting, flicker or Dabby flight.
- **Performance risk:** this much motion can pull the Lighthouse performance score below the guardrail target. Test it on a mid-range phone early, and lower the threshold or trim effects on inner pages if needed.

### Accessibility baseline

These are requirements, not preferences, so the palette above has to meet them:

- Text contrast of at least 4.5:1 against its background (3:1 for large text, control borders, focus rings and icons). The design system notes each pair's ratio; keep `text-muted` to small labels on `surface-ocean` and neon text to 24px and up.
- Visible keyboard focus on every interactive element.
- Focus is a 2px `text-primary` outline offset 4px with `focus-halo`, and every interactive element is at least 44px (`touch-target`).
- Animations respect `prefers-reduced-motion`.
- Color is never the only way to show a state (for example registration closed).

### Assets to attach

The logos and Dabby artwork live in the design system's Logos group: `dsc-logo-dark.png` (site header), `dsc-logo.png` (light grounds), `dsc-ukm-binus-lockup.png`, and Dabby in hologram, dark and original versions. Copy them into the repo; never redraw them.

## Page presentation

**Decision (December 2026):** Home (option C) is the main home page and the show; every other page is a tool. All pages share the Ocean neon colors, type and header, but motion gets calmer as content gets denser, so the effects stay special and long text stays readable.

### Motion levels

| Level | Pages | What they get |
| --- | --- | --- |
| Show | `/` | Everything: loader, pinned scenes, data network, Dabby's journey |
| Browse | `/research`, `/projects`, `/events`, `/articles`, `/team`, `/team/<department>`, `/about`, `/join` | One opening moment, reveals, one signature interaction, cursor effects on cards and rows; no loader, no long pins |
| Read | `/research/<slug>`, `/projects/<slug>`, `/events/<slug>`, `/articles/<slug>`, `/members/<slug>`, `/contact`, `/assets`, `/about-site` | Reveals only; prose never moves and has no cursor effects |

Every level keeps the floating header, the page wipe, the custom cursor, the progress bar, the footer and full reduced-motion support.

### Shared page shell

Build these once as shared Astro components before restyling pages, so all pages stay in step:

- **Site header and footer** from Home.
- **Page hero:** section label ("(05) Research"), a title that rises letter by letter, one lead line, an optional cycling word.
- **List row:** the hairline row from Home's alumni and benefits, with hover glow, a preview card that follows the cursor, and an arrow.
- **Filter chips, glass card, and a detail layout** (narrow reading column plus a sticky side panel).

Reading pages sit on `surface-deep` or `surface-deeper`. On plain `surface-ocean`, `text-secondary` is only 5.0:1 and `text-muted` 4.5:1, too close for long text.

### Research (pilot page)

- **`/research` hero:** a small version of Home's data network where each node is a publication: verified papers are filled dots, unreviewed ones are rings, matching Home's legend. Hover shows the title; click opens the paper. This is the page's signature interaction.
- **Featured:** one large glass card with title, authors, the first lines of the abstract, and the DOI and Read buttons.
- **All publications:** filter chips (year, type, keyword, verification status) over list rows; hovering a row previews the abstract. Status is always written in words, never shown by color alone.
- **How we verify:** a three-step strip that lights up step by step on scroll.
- **Submit:** a big outlined "PUBLISH" word in the EVENTS style, the file, license and consent facts, and the Google Form button.
- **`/research/<slug>`:** the abstract as the main column on `surface-deep`; a sticky side panel with PDF/DOI, keywords and the verification badge; the Cite box as a code panel with APA and BibTeX tabs and a copy button that glows "Copied"; related work as list rows.

### Other pages

| Page | Presentation | Signature interaction |
| --- | --- | --- |
| `/projects`, `/projects/<slug>` | Same pattern as Research; covers unclip upward; stack filters as chips. Detail is a case study: problem, data, approach, result | A scan line draws between case-study sections |
| `/events`, `/events/<slug>` | Upcoming events in Home's sideways card strip; past events as rows grouped by year | Running chip and countdown for "Registration closes" |
| `/articles`, `/articles/<slug>` | Featured article plus rows; the detail page is the calmest on the site | Reading progress bar |
| `/team`, `/team/<department>` | Departments as glass cards; each department page shows its head, members and past generations | Portrait cards tilt toward the cursor; department names light up on scroll |
| `/members/<slug>` | Read level: photo, role history as rows, publications, contact toggles | None beyond reveals |
| `/about` | Pinned Vision statement with words lighting up, missions as a numbered list, values as glass cards | Partners marquee |
| `/join` | The most energetic inner page: cycling line, tiers as three glass cards, registration steps lighting up in order | A pinned "JOIN" moment at the end; Dabby's biggest appearance |
| `/contact`, `/assets`, `/about-site` | Functional: underline inputs that glow on focus, rows for files | None |

### Dabby on inner pages

Dabby does not travel on inner pages. He stays small (about 64px) in a lower corner, says one line suited to the page (Research: "Every dot is a paper. Click one!") and keeps his poke reaction. On Read pages he appears only near the end of the page.

### Rollout order

1. Shared shell plus `/research` and `/research/<slug>` as the pilot, reviewed with the stakeholder before anything else.
2. `/projects` and its detail page (same list-to-detail pattern).
3. Events and Articles.
4. Team, department and member pages, About, Join.
5. Contact, Assets, About this site.

Missing facts stay as `[placeholders]`, including counts, citation numbers and paper titles.

### To decide

- [ ] Show Dabby on all inner pages, or only on Home and Join?
- [ ] Fill the Research network hero with placeholder papers until real ones exist?
- [ ] Delete the Home option B mockup, or keep it as a reference?

## Content model

Nine content collections drive every page. Each gets an Astro schema and a matching Sveltia collection, so editors fill in forms instead of writing code. Settle this list before building any page.

| Collection | Fields | Feeds | Notes |
| --- | --- | --- | --- |
| `events` | title, slug, date, endDate?, venue, campus, type (workshop / seminar / company visit / competition / leadership / social / PKM / recruitment), tier (recruitment only: Activist / Pengurus), partners\[\], cover, gallery\[\], summary, body, ogImage, ogImageAlt, status (derived from date), layout (standard / flagship), theme (flagship only), modules\[\] (see Event template) | Events, Home | One entry per event; the recap and photos live on the same entry |
| `articles` | title, slug, date, tags\[\], cover, summary, author, body, relatedEvent? | Articles, Home | Use for announcements and tutorials that aren't a single event |
| departments | name, slug, logo, logoAlt, shortName?, description, accent? (from the Ocean neon tokens only), order, active (current / retired) | Team, department pages, member pages, events | A new department is added in the CMS with no code change; a retired one keeps its page for past generations |
| `members` | name, slug, role, department (relation to `departments`), generation (e.g. Gen 5), period (e.g. 2026–2027), history\[\] (period, department, role), photo, bio?, status (current / alumni), contacts (toggle modules, see Member profile pages), order | Team, Home | Handover = add the new generation's entries; no code change |
| `testimonials` | name, formerRole, period, currentRole, photo, quote | Home, Join | Write quotes from scratch with the alumni's consent |
| `projects` | title, slug, members\[\], date, type (competition / research / personal), result?, tags\[\], repoUrl?, demoUrl?, cover, body | Projects | New; show what the club actually builds |
| publications | title, slug, type, authors\[\] (member relation or external), date, abstract, keywords\[\], venue?, doi?, externalUrl?, pdf?, license, relatedProject?, cover?, ogImage?, ogImageAlt?, featured, verification (verified, verifiedBy, verifiedDate, verificationNote), officialDetails?, draft | Research, member pages | Only accepted submissions; edited by the Head of Research |
| `site` (single file) | tagline, vision, mission\[\], benefits\[\], email, socials{}, campuses\[\], joinUrl (official BINUS registration), joinRedirect, joinSteps\[\], tiers\[\], recruitmentOpen, contactEnquiryTypes\[\], form messages, assetsHelpText, assetCategories\[\], webTeam\[\], researchIntro, researchSubmitUrl | Every page | Global settings editable from the CMS |
| assets | title, category, description, url, access (public / members), owner (a role), format?, lastChecked, order, visible | Digital assets page, Join | Links out to Google Drive and never loads files from it. Access is controlled in Drive. |

Departments are a collection, not a hardcoded list. Seen on the current site: Executive (President, Secretary, Treasurer), Education and Development, Creative and Media, Human Capital, Public Relation; DPI and any others still to confirm with the board, along with each department's logo. Slugs use the correct spelling, for example `human-capital`. Members and events point to a department by relation, so renaming one in the CMS updates everywhere.

## Member profile pages

Every member gets their own page at `/members/<slug>`, linked from their department page at `/team/<department>`. The URL stays the same when they change department or become alumni. Contact links are optional modules, each with its own on/off toggle in Sveltia, the same way event modules work. The old site's profile URLs follow `/datascienceclub/people/<name-slug>/`, so reuse the same slug and each old page can redirect one to one.

### Fields

**Always present:** name, slug, role, department, generation, period, department and role history, photo (+ required alt text), short bio (optional), status (current / alumni), order, and `indexable` (see Privacy below).

**Contact modules:** each is an object with an `enabled` toggle plus its own fields. The page renders a contact button only when its toggle is on and its value is filled in.

| Contact | Fields | Default | Link the site builds |
| --- | --- | --- | --- |
| Instagram | handle | On | `https://instagram.com/<handle>` |
| WhatsApp | number (international format, digits only), optional prefilled message | Off | `https://wa.me/<number>?text=<message>` |
| LINE | LINE ID | Off | `https://line.me/ti/p/~<id>` |

The contact list is a configurable registry (key, label, icon, URL pattern), so adding LinkedIn, GitHub, email or a portfolio link later means adding one entry and no template changes. I'd suggest LinkedIn at least, since the current model already had it.

### Page layout

Photo, name, role and department (with its logo, linking to the department page), generation and period, a short history of past roles by period, bio, then the contact buttons that are switched on. Show "Alumni" with the final role for past members.

### Privacy and limits

- **A toggle controls what the page shows, not what can be scraped.** Anything rendered is in the page source, so a public WhatsApp number can be collected by bots and spammed. Treat "on" as publishing the number publicly.
- **Consent first.** Phone numbers and LINE IDs are personal data under Indonesia's personal data protection law (UU PDP). Only turn them on after the member agrees, and remove them promptly on request.
- **Defaults.** Keep WhatsApp and LINE off by default. Switch them on mainly for roles that deal with outsiders (President, Public Relation, Community Collaboration, Competition), and leave other members on Instagram only.
- **Alumni.** Hide WhatsApp and LINE automatically once `status` is alumni, unless the member re-enables them.
- **Search visibility.** A page with only a photo and links is thin content and puts a member's name in search results. `indexable` defaults to off (the page gets `noindex`), and is switched on for members who have a bio. The pages stay in the site navigation either way.
- **Links.** Open external contact links with `rel="noopener noreferrer"`.

### To check in the prototype

- Whether the pinned Sveltia version can hide a contact's value fields while its toggle is off. If it can't, the fields stay visible in the editor, and the toggle still controls what the site shows.
- That the build fails clearly when a toggle is on but its value is empty.

## Event template

Every event uses one template: a fixed core plus 27 optional modules that editors add, reorder or hide in Sveltia. Flagship events (EXPO, DSCO, LDKCP) switch on theme controls for editors and a code escape hatch for developers.

### Core fields (always present)

Title, slug, start and end date/time, campus and venue, event type, cover image (with required alt text), summary, partners, SEO description, OG image + OG alt text (per event, see below), `layout` (standard / flagship), `draft`.

### OG image per event

Every event has its own OG image, already compressed, uploaded and replaceable from Sveltia. The site serves it exactly as uploaded, with no further processing.

- **CMS field:** `ogImage` (required image widget) and `ogImageAlt` (required text) in the event's core fields. Editors can replace them at any time.
- **Spec:** 1200×630 px (1.91:1), JPG or PNG, ideally under \~300 KB. Avoid WebP, because some platforms don't show it in previews reliably. Make sure the upload optimizer doesn't convert this field to WebP.
- **Storage:** in a dedicated media folder for this field, e.g. `public/og/events/<slug>.jpg`. It's served as-is with a stable URL. It doesn't go through Astro `<Image>`, because the file is already compressed.
- **Meta tags:** `og:image` and `twitter:image` use an absolute URL (domain + path), plus `og:image:width`, `og:image:height` and `og:image:alt`.
- **Fallback:** if it's empty for any reason, use the cover image, then the site's default OG image (set in the CMS `site` settings).
- **Changing an image:** WhatsApp, LinkedIn and Facebook cache previews. Upload the replacement under a new filename (e.g. `<slug>-v2.jpg`) and refresh with the Facebook Sharing Debugger or LinkedIn Post Inspector.
- **Other collections:** use the same `ogImage` / `ogImageAlt` fields for articles and projects so every shareable page is consistent.

### Optional modules

| # | Module | What it shows | Main fields | Phase |
| --- | --- | --- | --- | --- |
| 1 | Hero | Top banner, replacing the plain cover | variant (image / video / gradient / interactive), heading, subheading, buttons | All |
| 2 | Announcement banner | Strip for urgent notes (venue change, last call) | text, link, tone (info / warning) | Before |
| 3 | Registration CTA | Button to the Google Form, auto-closes after the deadline | form URL, deadline, quota, fee text, button label, closed message | Before |
| 4 | Countdown | Live countdown to the start or the registration deadline | target (start / deadline) | Before |
| 5 | Overview | Main description | rich text | All |
| 6 | Highlights / benefits | What attendees get | items\[\] (icon, title, text): SAT points, certificate, prizes, networking | Before |
| 7 | Who should join | Audience and prerequisites | audience text, requirements\[\] | Before |
| 8 | Agenda | Time-based schedule, multi-day capable | items\[\] (day, time, title, speaker, location) | Before / During |
| 9 | Speakers & mentors | Speaker cards | people\[\] (name, title, organization, photo, LinkedIn, bio) | Before |
| 10 | Partners & sponsors | Tiered logo wall | partners\[\] (name, logo, URL, tier) | All |
| 11 | Venue & map | Room, directions, map embed | room, address, map URL, notes | Before |
| 12 | Competition timeline | Stages and dates | stages\[\] (name, date, description) | Before |
| 13 | Prizes | Prize breakdown | prizes\[\] (rank, reward, note) | Before |
| 14 | Rules & guidebook | Rules summary and documents | rich text, files\[\] (PDF) | Before |
| 15 | Results & winners | Podium or ranked list | winners\[\] (rank, team, members, project link) | After |
| 16 | Recap stats | Big numbers | stats\[\] (value, label): attendees, teams, hours | After |
| 17 | Photo gallery | Grid with lightbox | images\[\] (file, alt, caption), layout (grid / masonry / carousel) | After |
| 18 | Video | YouTube embed or aftermovie | URL, title, poster image | All |
| 19 | Materials & resources | Slides, notebooks, repos, recordings | items\[\] (label, URL, kind) | After |
| 20 | Participant testimonials | Quotes from attendees | quotes\[\] (name, role, quote, photo) | After |
| 21 | Committee | Organizing team | people\[\] (member relation or plain name, role, photo?). Linked members get the event listed on their profile. | All |
| 22 | FAQ | Accordion | items\[\] (question, answer) | Before |
| 23 | Contact person | Who to ask | name, role, email / Instagram / WhatsApp link | Before |
| 24 | Social embed | Instagram or TikTok post | post URL | All |
| 25 | Related | Linked events and articles | events\[\], articles\[\] (relations) | After |
| 26 | Interactive showpiece | A developer-built component picked from a list | component (select), props (key/value) | All |
| 27 | Custom section | Free-form fallback | heading, rich text, image, alignment | All |

### Recommendations

1. **Modules as a typed list.** Make `modules` a list widget with variable `types` (Decap-style config, which Sveltia reads). Editors add, reorder and remove modules from a menu. Give every module a `hidden` toggle so content isn't lost when it's turned off.
2. **One component per module.** Put each module in `src/components/event-modules/<Type>.astro`, connected by a registry map from type to component. Validate everything with a zod discriminated union, so a malformed module fails the build instead of the live page.
3. **Presets, not blank pages.** Keep draft template entries (`_template-workshop`, `_template-competition`, `_template-seminar`, `_template-flagship`) with sensible modules already switched on. Editors duplicate one and fill it in. Drafts are excluded from the build.
4. **Time-aware without manual edits.** Status (upcoming / past) and the closed state of Registration are worked out from dates at build time. A static site only changes when it rebuilds, so trigger a daily rebuild with a GitHub Actions cron that calls a Cloudflare deploy hook. Countdowns run in the browser, so they're always current.
5. **Flagship theming for editors.** With `layout: flagship`, a `theme` group appears: accent color (preset palette plus a custom option), hero variant, background pattern, font pairing preset, dark/light mode and a custom OG image. These map to CSS custom properties, so a theme is data, not code. Offer presets rather than free CSS to keep the brand consistent.
6. **Flagship escape hatch for developers.** Two levels. First, the Interactive showpiece module picks from components registered in `src/components/showpieces/`. Second, for a full rebuild, create `src/pages/events/<slug>.astro`: Astro serves a static route ahead of the dynamic `[slug]` route, so that page replaces the template while still reading the same CMS entry.
7. **Guardrails.** Make alt text required on every image field, respect `prefers-reduced-motion` in every animation, and set a size limit on gallery uploads. Turn on Sveltia's built-in WebP optimization for uploads.

## Digital assets page

The club's shared files (logos, mascot, templates, photo archive, documents) get a catalog page at `/assets`, managed in Sveltia, so any member can find them without asking the previous leader. The page only lists and links. The website never loads files from Drive, and access is controlled by Google Drive permissions, not by the page.

### How it works

- **Catalog in the CMS.** An `assets` collection (fields below). Editors add, reorder and hide entries like any other content.
- **Access lives in Google.** The Drive folders are owned by the club account, never a personal one, and shared with a club Google Group instead of "anyone with the link". Handover then means changing the group's members, and no link changes. As far as I know, Drive accepts a group address as a sharing target and a free group can be created from a regular Google account. Confirm both in the prototype.
- **Public brand kit in the repo.** A small zip (logos, colors, fonts) under `public/brand-kit/`, listed as a Public entry, so partners and media never depend on Drive.
- **Where it's linked.** The footer ("Digital assets"), the `/join` page (a "Once you're in" block for new members), and the handover docs.
- **Not indexed.** The page has `noindex` and is left out of the sitemap. Don't block it in `robots.txt`, or search engines can't see the `noindex`. This only keeps it out of search results: anyone with the URL can open the page, so the Drive permissions are the real protection.

### Fields

| Field | Type | Notes |
| --- | --- | --- |
| `title` | text |  |
| `category` | select | Brand, Mascot, Templates, Photo archive, Documents, Partner logos, Other. The list lives in `site` settings. |
| `description` | text | What's inside and when to use it |
| `url` | URL | Drive, Docs, Canva or Figma link |
| `access` | select | Public, or Members (Google sign-in with the club group) |
| `owner` | text | A role (for example Head of Creative and Media), not a person's name, so it survives handovers |
| `format` | text, optional | SVG, PSD, PDF… |
| `lastChecked` | date | Last time a human opened the link as a regular member and confirmed access works |
| `order`, `visible` | number, toggle | Sorting, and hiding without deleting |

### Page layout

Entries are grouped by category. Each shows its title, description, an access badge, the owner role, the last-checked date and an Open button (new tab, `rel="noopener noreferrer"`). Members-only entries say to sign in with a Google account that's in the club group. A help line at the top ("Can't open a link? Ask…") comes from `assetsHelpText` in `site` settings. At build time, entries whose `lastChecked` is older than 12 months get a "may be out of date" label.

### Keeping it healthy

Drive shows a normal sign-in page for a link you can't access, so an automatic link checker can't detect broken permissions. Once a year (it's in the handover checklist), re-verify each link by hand as a regular member, not as the admin, and update `lastChecked`.

### Starting entries

This table is the planning list. Fill it in with links, then enter the rows in the CMS once the site is built. Use roles in the Owner column.

| Asset | Link | Owner | Notes |
| --- | --- | --- | --- |
| Asset folder (root) | <https://drive.google.com/drive/folders/1EV8sQlCYqgvJzroKl6cpbcEdaceiGIPY?usp=sharing> | Orlando Diamond Prasetyo (orlandodiamondprasetyo@gmail.com) | Main shared folder |
| Logo files (SVG, PNG) | <https://drive.google.com/file/d/1pi2QoBWv454ng3QeF5bPDLPy9jTxYlM6/view?usp=sharing> \
<https://drive.google.com/file/d/1r_O2lc9gUfLwCndbfGj9HxIRdlfQKnOb/view?usp=drive_link> \
<https://drive.google.com/file/d/1xssBs6RawmXk45kO141ivultRWW_9i0b/view?usp=drive_link> | Orlando Diamond Prasetyo (orlandodiamondprasetyo@gmail.com) | Light and dark versions |
| Mascot | <https://drive.google.com/file/d/1Q5Dpi0e_tySMCU-T60CjtCsqXXRY8hY4/view?usp=drive_link> | Orlando Diamond Prasetyo (orlandodiamondprasetyo@gmail.com) | All poses and expressions |
| Labels and stickers |  |  |  |
| Brand colors and fonts | <https://docs.google.com/document/d/1YDTClAgR_FMoxMI5S4amOShI-MKaTx-b/edit?usp=drive_link&ouid=100573620949837656849&rtpof=true&sd=true> | Orlando Diamond Prasetyo (orlandodiamondprasetyo@gmail.com) | Hex codes, font names and licenses |
| Design templates (Canva / Figma) |  |  | Instagram posts, banners, certificates |
| Event photo archive |  |  | Full-resolution originals by event |
| Team photos |  |  | Grouped by generation |
| Partner and sponsor logos |  |  | Prefer SVG |
| Documents (proposals, guidebooks) |  |  |  |

## Research publications

The Research division gets a public page at `/research` listing the papers, research articles and preprints written by DSC Research members. Members submit through a Google Form. The Head of Research reviews each submission and publishes the accepted ones through Sveltia CMS as entries in a new `publications` collection.

**Decision:** submit through Google Forms, review in Drive and Sheets, publish through the CMS. Submissions do not go straight into the CMS, for three reasons:

- **The repo is public.** Anything committed, even as a draft, is visible on GitHub, and unaccepted manuscripts must stay private. Only accepted work enters the repo.
- **No review queue in Sveltia.** Its documentation lists Editorial Workflow (draft, review, publish through PRs) as not yet supported. Recheck this as Sveltia approaches 1.0.
- **CMS access is all or nothing.** It requires GitHub write access to the repo, and Sveltia has no per-collection permissions. Giving every research member that access is too much.

### Workflow

1. A member opens the "Research submission" Google Form from the button on `/research`. The form link lives in the CMS as `site.researchSubmitUrl`.
2. Answers go to a Sheet, and uploaded files go to a research submissions folder in the club account's Drive. Both are shared only with the Head of Research and the board.
3. The Head of Research reviews in the Sheet using a status column: Received, In review, Revisions requested, Accepted, Published, Declined. Feedback goes to the author by email.
4. On acceptance, the Head of Research creates a `publications` entry in the CMS: fills in the metadata, uploads the PDF or adds the DOI link, and turns `draft` off. The save commits to the repo and Cloudflare deploys it.
5. The Sheet row is set to Published with the page URL.

Google Forms file uploads have three limits to plan for. Respondents must sign in with a Google account. Files are stored in the form owner's Drive and count against its 15 GB (see Known issues below). The form must sit in My Drive, because file-upload questions are not available in shared drives.

### Submission form fields

- Title, type (journal article, conference paper, preprint, research article, thesis summary), and abstract (up to about 300 words).
- Authors with affiliation, marking which are DSC members; a corresponding author and their email.
- Keywords, and the paper's status elsewhere: unpublished, under review elsewhere, or published (with DOI). The author can also ask for verification, and the Head of Research decides.
- PDF upload, one file, with a size limit set in the form (suggested 10 MB).
- License choice, with CC BY 4.0 as the default.
- Required checkboxes: all co-authors agree to publication on the site; the author has the right to post the PDF; consent to show their name and photo (UU PDP).

### `publications` fields

| Field | Type | Notes |
| --- | --- | --- |
| `title`, `slug` | text | Required. Slug generated from the title. |
| `type` | select | Journal article, conference paper, preprint, research article, thesis summary. |
| `authors[]` | list | Each author is either a member (relation to `members`, links to `/members/<slug>`) or an external name with affiliation. Order matters. |
| `date` | date | Publication date, or the date accepted on the site. |
| `abstract` | long text | Required. |
| `keywords[]` | list | Used for filters. |
| `venue` | text, optional | Journal or conference name. |
| `doi`, `externalUrl` | text, optional | DOI, arXiv, publisher page or repository. |
| `pdf` | file, optional | Stored in the repo, at most 10 MB. Leave empty when the publisher does not allow self-archiving. |
| `license` | select | CC BY 4.0, CC BY-NC 4.0, all rights reserved. |
| `relatedProject` | relation, optional | Links to a `projects` entry, such as the code behind the paper. |
| `cover`, `ogImage`, `ogImageAlt` | image, optional | Same OG handling as events. |
| `featured` | toggle | Pins the entry to the top of `/research`. |
| `draft` | toggle | On by default. |
| verification, officialDetails | toggle modules | See Official and unofficial publications below. |

`projects` keeps code, demos and competition results. `publications` holds the written work, and the two link to each other through `relatedProject`.

### Official and unofficial publications

The page carries both official and unofficial work. Each entry has a verification module with its own toggles in the CMS, like the event and member modules. When verification is on, the entry shows a check badge. When it is off, the entry shows an "Unreviewed" label.

Proposed definition (to confirm): **official** means the work passed DSC Research's review or was published in an external peer-reviewed venue. **Unofficial** means student work, preprints, drafts and anything not yet reviewed.

| Field | Type | Notes |
| --- | --- | --- |
| `verified` | toggle | Off by default. Turns the check badge on. |
| `verifiedBy` | select | DSC Research review, lecturer advisor, or external peer-reviewed venue. Required when `verified` is on. |
| `verifiedDate` | date | Required when `verified` is on. |
| `verificationNote` | short text | Public, one or two lines on what was checked, for example "Methods and results checked by the Research board". |
| `officialDetails` | toggle module | For work published in an external venue: publisher, ISSN or ISBN, volume, issue, pages. |

Rules for the badge:

- The badge reads "Verified by DSC Research" and links to a short "How we verify" explanation (`site.researchVerifyHelp`). DSC is not an accrediting body or a formal journal, so a bare "Verified" could be read as peer review by a recognized publisher.
- Unofficial entries say "Unreviewed" with a one-line note, so readers can tell the difference at a glance on the list and on the detail page.
- The schema fails the build when `verified` is on but `verifiedBy` or `verifiedDate` is empty.
- Reviewer names and review comments stay in the Sheet, never in the public repo.
- Sveltia has no per-field permissions, so only the Head of Research should touch these fields. Git history shows who changed them.

### Pages

- **`/research`:** an intro (`site.researchIntro`), the submit button, featured entries, then the full list with filters by year, type, keyword and verification status in plain JavaScript.
- **`/research/<slug>`:** title, authors linked to their member pages, date, venue, abstract, keywords, PDF download or DOI button, license, related project, the verification badge or Unreviewed label with its note, and a Cite box with APA and BibTeX copy buttons.
- **Member profile pages** list that member's publications automatically through the `authors` relation.
- **SEO:** `ScholarlyArticle` JSON-LD and the Google Scholar `citation_*` meta tags (title, authors, publication date, PDF URL). Scholar indexing is not guaranteed even with these tags.

### Rules for the Head of Research

These go into `HANDOVER.md` so the next Head of Research inherits them.

- Before publishing, confirm co-author consent and the right to post. For papers already published elsewhere, follow the publisher's self-archiving policy; when unsure, link the DOI instead of uploading the PDF.
- Check for an abstract, references and original work. Use a similarity checker when the author's lecturer or BINUS can provide one. Turn verification on only when the review is finished.
- Compress PDFs before upload and keep each one under 10 MB.
- Takedown: when an author asks for removal, turn `draft` on and delete the PDF. Git history still holds the old file, so a complete removal needs the web team to purge it from history.

### Known issues

- **Drive storage.** Form uploads count against the club account's 15 GB. At the expected submission rate the team estimates 2–3 years before it fills; this is an estimate, not a measurement. It is accepted for now and will be revisited later. When storage is nearly full, Google can stop a form from accepting responses, so check the storage figure once a year at handover. Record this in the "Limits and known issues" part of `HANDOVER.md`.

### To check

- [ ] Name the page. "Journal" can suggest a formally peer-reviewed journal with an ISSN; "Research" or "Publications" avoids that, and fits better now that some entries are unofficial.
- [ ] Ask the Research division how many submissions to expect per year, to size Drive and repo use.
- [ ] Confirm the Head of Research and one deputy have GitHub accounts, and add them to the content editors team.
- [ ] Decide whether non-member co-authors and non-member submissions are allowed. Also confirm the definition of official and who may verify.
- [ ] Recheck whether Sveltia supports Editorial Workflow, and revisit the decision if it does. Also check whether Sveltia can hide the verification fields while the toggle is off, the same question as for member contact modules.

## Website handover

The goal is that the next web dev can take over without asking you. It has four parts: a normal public profile plus a public About page, a public `docs/HANDOVER.md` in the repo for everything non-sensitive, a restricted note in the club Drive for account details, and a yearly checklist.

### Repo setup: one public repo (decided)

**Decision:** one public repo in the club's GitHub organization, plus a separate restricted note for account details (see below). The repo was first made public because Vercel Hobby can't deploy private organization repos. Cloudflare Pages deploys organization repos, public or private, through its GitHub app, so a private repo is now possible. It stays public for now (open handover, no cost), and the board can change that later. Confirm in the prototype that the org repo deploys.

Because the code and its git history are public, nothing sensitive may ever be committed: no passwords, API keys, account details or personal contact data. Considered and set aside: staying on Vercel (Hobby has one seat and is limited to non-commercial use, and Pro is [$20/month](https://vercel.com/platforms/pricing) for a private org repo), GitHub Pages (static only, no server code, no real redirects or headers), a private repo in a personal account, and mirroring a private repo with a GitHub Action ([community guide](https://dev.to/seeratawan01/how-to-deploy-github-org-repos-to-vercel-for-free-bookmark-this-1b18)), which adds a moving part for the next dev to maintain.

### Public side

- **Your profile:** a normal member page at `/members/<slug>`, in a `Web Team` department. No special page and no secrets.
- **`/about-site`** (linked in the footer): what the site is built with (Astro, Sveltia, Cloudflare Pages), the web team of each generation (lead or developer, linking to their profiles), how to report a problem or suggest a change, and the last-updated date. It can link to the public repo, but shows no account names or configuration. The data lives in `site` settings as `webTeam[]` (generation, members as relations to `members`, role).

### Handover docs: public by default, account details restricted

Handover content is split by sensitivity, not by repo. Most of it isn't sensitive, so it lives in `docs/HANDOVER.md` in the public repo, where it's versioned and always travels with the code. Only account details live in a restricted note outside the repo. Use roles, not personal names, wherever possible. The code repo's `README.md` points to both.

| # | Section | Where | What goes in it |
| --- | --- | --- | --- |
| 1 | Purpose and status | Public | What the site is, live URL, current maintainers (by role), last update date, pinned versions (Node, Astro, Sveltia) |
| 2 | Quick start | Public | Clone, install, set env vars, run locally, build. A new dev should finish in under 30 minutes. |
| 3 | Accounts and ownership map | **Restricted** | One row per service: GitHub org, Cloudflare, domain registrar, DNS, Resend, Turnstile, club Google account and group, Search Console, password manager. Columns: owning club email, 2FA method, who has access, password-manager entry name, renewal date and cost. The public file only lists the service names and says where the restricted note is. |
| 4 | Architecture | Public | Diagram and folder layout. The flow: CMS edit, commit, Cloudflare build, live. The contact form flow and the Sveltia login Worker. |
| 5 | Environment variables | Public | Names, purpose, where each is set and how to rotate it. Fake example values only. |
| 6 | Content guide | Public | How to add an event, profile, article and asset. The event module reference, OG image spec and image compression rules. |
| 7 | Deploy and rollback | Public | What triggers a deploy, preview URLs, how to roll back, and the daily rebuild job and how to check it ran |
| 8 | Domain, DNS and email | Public, renewal details restricted | Every DNS record and what it's for (site, Resend SPF and DKIM), and what breaks if the domain lapses. The registrar account and renewal date go in the restricted note. |
| 9 | SEO and analytics | Public | Search Console property, sitemap, the old-URL redirect map, Cloudflare Web Analytics limits, how to check indexing |
| 10 | Design system | Public | Token file location, palette and fonts with licenses, how flagship themes work |
| 11 | Flagship events | Public | How to add a custom event page and a showpiece component |
| 12 | Limits and known issues | Public | Cloudflare plan limits, the Resend daily cap, the pinned pre-1.0 Sveltia version, ideas deferred |
| 13 | Troubleshooting | Public | CMS login fails, build fails on validation, contact form doesn't deliver, preview image doesn't update, site doesn't rebuild |
| 14 | Decision log | Public | Short dated entries: why Astro, why Sveltia, why images live in the repo and not Drive, why one public repo |
| 15 | Contacts | Roles public, personal details **restricted** | The BINUS website handler and student affairs by role in the public file. Personal contact details, and past maintainers who agreed to be contacted, go in the restricted note. |
| 16 | Yearly handover checklist | Public | The checklist below |

### Restricted handover note

A short document in the club Drive, in the `10_Website` folder. The folder is owned by the club account and shared only with the board and the web team group. A copy of the key points can also sit in the password manager as a secure note. `docs/HANDOVER.md` tells the next dev that this note exists and where to find it, and nothing more.

It contains:

- the accounts and ownership map: for each service, the owning club email, the 2FA method and where recovery codes are kept, who has access, the password manager entry name, and the renewal date and cost
- the registrar account and domain renewal details
- personal contact details of the BINUS website handler and student affairs, and of past maintainers who agreed to be contacted
- anything else that would help someone take over an account

It never contains passwords or API keys, only the name of the password manager entry.

### WhatsApp's role

WhatsApp is for the personal part of a handover only: handing over access, explaining context, and answering questions during the 2–4 week shadow period. Send a pointer ("read `docs/HANDOVER.md` and open the restricted note in `10_Website`"), not the content itself. A chat can be lost with a phone and isn't versioned, and a handover that depends on one person forwarding a file breaks the first time someone forgets.

### Secrets policy

Passwords, API keys and OAuth secrets never go in the repo, any doc or WhatsApp. They live in a shared password manager under the club account (for example Bitwarden's free plan), and both `HANDOVER.md` and the restricted note only name the entry. Environment variable names are listed, but their values aren't. Because the repo is public, the accounts map and owner emails stay out of it too.

### Yearly handover checklist

- [ ] Add the new devs to the GitHub org and keep at least two owners.
- [ ] Update the password manager's members and remove people who have left.
- [ ] The new dev completes the quick start and ships one change through a preview deploy.
- [ ] Rotate the Resend key, the Turnstile secret and the CMS login secret if anyone who left had them.
- [ ] Check the Google Group's members and re-verify every asset link, then update `lastChecked`.
- [ ] Check the domain's renewal date and the registrar's contact email.
- [ ] Update the `webTeam` credits on `/about-site`.
- [ ] Walk the new editors through adding an event and a profile.
- [ ] Keep a shadow period of 2–4 weeks, with the previous dev available for questions.
- [ ] Update the restricted handover note in `10_Website` and confirm the new dev can open it.
- [ ] Confirm `10_Website` is shared only with the board and the web team group.

## Building with a coding agent

Most of the site will be built by a coding agent (Claude Code or similar). The agent only knows what is in the repository, so the context, the rules and the checks have to exist before the first prompt. Four principles drive this section: one short `AGENTS.md`; details in `docs/`; rules that matter are enforced by tooling, not only written down; and real content is seeded so the agent never has to invent it.

### AGENTS.md

One file at the repo root, kept under roughly 150 lines because agents follow long files less reliably. Claude Code reads `CLAUDE.md`, so add a `CLAUDE.md` that contains only `@AGENTS.md` (or a symlink) to keep a single source. A separate `rules.md` is not read automatically, so the unchangeable rules live inside `AGENTS.md` under "Hard rules".

| Section | What it must include |
| --- | --- |
| Project summary | What the site is, who it is for, the one-sentence goal, and a pointer to `docs/PLAN.md`. |
| Stack | Astro (static), plain HTML/CSS/JS, Sveltia CMS (with the sveltia-cms-auth Worker), Cloudflare Pages, Resend, Turnstile. Versions pinned. React or any UI framework only with approval. |
| Commands | Install, dev, build, check, lint, format, and the exact set to run before opening a PR. |
| Folder map | `src/pages`, `src/content`, `src/components`, `src/styles`, `public/`, the CMS admin folder, the contact API route, `docs/`. |
| Conventions | Naming, English copy, accessibility baseline, images through Astro `<Image>` from the repo, colors and spacing only from the tokens in `docs/DESIGN.md`. |
| Content rules | Content lives in `src/content` and is validated by the schemas. Never invent content. Schema changes go with an update to `docs/CONTENT-MODEL.md` and the seed. |
| Hard rules | The list below. |
| Workflow | Plan first and wait for approval, one slice per branch and PR, commit message style, update `docs/` in the same PR, what to report in the PR (assumptions, TODOs, checks run). |
| When to stop and ask | Missing content, a decision not in `docs/DECISIONS.md`, a new dependency, a schema change, anything touching secrets, deployment or the domain. |
| Pointers | Links to every file in `docs/`. |

**Hard rules to put in the file:**

- Never commit secrets, `.env` files, tokens, or personal phone numbers and emails. The repo is public. Use `.env.example` with placeholders.
- Never push to `main` and never force push. Work on a branch and open a PR.
- Never invent names, dates, statistics, quotes or member contacts. Write `TODO` instead.
- Do not add dependencies, change the stack, or reverse an entry in `docs/DECISIONS.md` without asking.
- Do not change a content schema without updating `docs/CONTENT-MODEL.md` and the seed in the same PR.
- Keep `noindex` on `/assets` and on any member page whose `indexable` is off.
- No third-party scripts or trackers beyond Cloudflare Web Analytics.
- Google Drive is never called at runtime. Drive links are plain outbound links only.
- Member contact modules stay off by default, except Instagram where the member has given a handle.
- Do not delete or rewrite sections of `docs/HANDOVER.md` without asking.

These files are advisory: an agent can still drift, especially in long sessions. That is why the guardrails below exist.

### docs/ folder

`AGENTS.md` only points to these files. Most of them can be written by exporting and trimming sections of this document.

| File | What it must include | Comes from this doc |
| --- | --- | --- |
| `PLAN.md` | Goal, audience, what is in and out of scope, the sitemap with each page's purpose and whether it is indexed, the build order, and a definition of done. | Overview, Sitemap, Roadmap |
| `ARCHITECTURE.md` | How the pieces fit: static build, CMS commit flow, contact route to Resend, Google Forms links, daily rebuild, deployment and domain, SEO setup (JSON-LD, sitemap, OG images). Environment variable names only, never values. | Tech stack, Forms, SEO |
| `CONTENT-MODEL.md` | Every collection as a field table (name, type, required, default, notes), relationships, slug rules, the 27 event modules with their toggle names and defaults, member contact modules, asset fields, `site` settings. | Content model, Event template, Member pages, Digital assets |
| `DESIGN.md` | Filled palette, typography, spacing, layout, components, motion rules, accessibility baseline, asset list. Mirrored as tokens in `src/styles/tokens.css`. | Colors and design |
| `DECISIONS.md` | One short entry per decision: date, decision, reason, alternatives rejected, status. Seed it with Astro, Sveltia, Google Forms, Resend, public repo, Cloudflare Pages hosting (over Vercel and GitHub Pages), Cloudflare Web Analytics, own `/join` page linking to the official BINUS registration, CMS-driven assets page, and the handover split. | All decision paragraphs |
| `HANDOVER.md` | The 16 public sections described in the handover section. | Website handover |
| `ROADMAP.md` | Ordered slices, each with acceptance criteria, plus open questions. GitHub Issues work too. | Roadmap and open questions |

Keep each file short and factual. If a file grows past a few pages, split it rather than let the agent skim it.

### Content seed

Seed the real content from the inventory sections into `src/content` before building pages, so the agent builds against real data and the site is never filled with lorem ipsum. Anything unknown is written as `TODO` with `draft: true`, never guessed.

| Collection or file | Seed with | Notes |
| --- | --- | --- |
| `site` settings | Club name, tagline, social links, footer links, join target, `assetsHelpText`, contact destination (a `TODO` until confirmed). | The join target is the official BINUS registration URL; seed it as `TODO` until the exact link is confirmed. |
| `members` | Current board and department heads from the inventory, with role, department and slug. Departments are seeded first (name, slug, logo as a `TODO` until the files arrive). | Contact modules all disabled. `indexable` off until the member consents (UU PDP). Photo is a placeholder. |
| `events` | Past events from the inventory with dates. At least one flagship and one standard event with many modules switched on, and one draft. | These exercise the template, so include one event with every optional module off. |
| `testimonials` | Alumni testimonials from the inventory. | Keep names and roles exactly as published. |
| `articles` | One clearly marked sample draft. | Only to prove the collection works. |
| `projects` | Known projects, otherwise one placeholder. |  |
| publications | Real published work if the Research division has any; otherwise one sample marked draft, with two authors (one member, one external) and a DOI link. | No PDF in the seed unless the author has agreed. |
| `assets` | The starting entries table from the Digital assets page. | Links are `TODO` until the Drive folders exist. |
| Page copy | Vision and Mission (current and suggested wording), About, and Benefits. | Mark which wording is current and which is suggested. |

Add a few edge-case fixtures as well: a member with no contacts, an event whose deadline has passed, and an asset whose `lastChecked` is stale. They let the checks prove the empty and expired states work.

### Guardrails

| Guardrail | What it protects | How |
| --- | --- | --- |
| Branch protection on `main` | Nobody, including the agent, pushes straight to production. | Use a ruleset that requires a PR and passing checks, and blocks force pushes. Sveltia saves commit straight to main, so give a content editors team (including the Head of Research) bypass for the PR rule only. CI still runs on their pushes, and a failed build is not deployed. |
| CI on every PR | A broken build or invalid content never merges. | GitHub Actions run `astro check`, build, lint, format check and a link check. Content schemas fail the build when a field is wrong. |
| Cloudflare preview per PR | A human sees the real result before merging. | Review the preview URL for every slice. |
| Lighthouse CI | SEO and accessibility do not regress. | Suggested thresholds: SEO and accessibility at least 95, performance at least 90. |
| Smoke tests | Core pages keep working. | A few Playwright checks: home, an event page, a member page, contact form validation, and `noindex` present on `/assets`. |
| Secret scanning | Secrets never reach the public repo. | Turn on GitHub secret scanning and push protection, and add gitleaks as a pre-commit hook. |
| `CODEOWNERS` | Key files change only with review. | Require the web lead on `docs/DECISIONS.md`, `docs/HANDOVER.md`, the content schemas and `.github/`. |
| Agent permissions | The agent cannot do the dangerous things. | In the agent's settings, deny reading `.env*`, force push, `rm -rf` and writing outside the repo, and allow only the listed commands. |
| Dependency updates | Known vulnerabilities do not linger. | Dependabot security updates, with versions pinned. |

Guardrails reduce risk but do not remove it, so every PR diff still gets read by a person.

### Initializing the repository, step by step

1. **Human: create the home.** In the club's GitHub organization, create the public repository from the club account and add the web team as collaborators. Turn on branch protection, secret scanning and push protection.
2. **Human: write the context first.** Create `docs/` from this document (`PLAN`, `ARCHITECTURE`, `CONTENT-MODEL`, `DESIGN`, `DECISIONS`). Fill the palette and typography in `DESIGN.md` before any UI work.
3. **Human with the agent: write `AGENTS.md`.** Draft it from the table above, add `CLAUDE.md` pointing to it, then ask the agent to summarize the hard rules back to check that it understood them.
4. **Agent: scaffold.** Astro project, folder map, `tokens.css`, base layout, `.gitignore`, `.env.example`, scripts, and a `README.md` that links to the docs. One PR.
5. **Agent: add the guardrails.** CI workflow, lint and format setup, `CODEOWNERS`, Lighthouse CI and the smoke tests. Merge this before any feature work, so every later PR is checked.
6. **Agent: content collections and seed.** Zod schemas generated from `CONTENT-MODEL.md`, then the seed files. The build must pass with the seed in place.
7. **Spikes before committing** (prototype the risky parts, each in its own throwaway branch): Sveltia admin with the sveltia-cms-auth Worker on Cloudflare committing to a test branch; deploying the organization repo on Cloudflare Pages through its GitHub app, and checking whether the dashboard offers Pages or Workers with static assets; the contact route as a Pages Function with Resend and Turnstile on a test domain. Record each result in `DECISIONS.md`. If one fails, update the plan before building further.
8. **Agent: build in slices**, one PR each: layout and home, about and vision, team and member pages, events list and event template, join, contact, assets page, research page, SEO (JSON-LD, sitemap, OG images), analytics.
9. **Human: review each slice** on its preview URL and in the Lighthouse report, then merge.
10. **Human: launch tasks.** Domain and DNS, Search Console, the 301 redirect request to the BINUS admins, final `HANDOVER.md`, and the restricted note in `10_Website`.

### Agent skills to install

Install five skills for the stack, add Matt Pocock's workflow skills, write two of your own, and commit all of them to the repo. A skill is an instruction file the agent follows, so every extra one costs context and adds something to review.

| Skill and source | Install command | Use it for | Install when |
| --- | --- | --- | --- |
| `cloudflare`, from [cloudflare/skills](https://github.com/cloudflare/skills) (official) | `npx skills add https://github.com/cloudflare/skills --skill cloudflare` | Pages, Pages Functions, static assets, the Sveltia login Worker | Repo setup |
| `wrangler`, same repo (official) | `npx skills add https://github.com/cloudflare/skills --skill wrangler` | Deploys, secrets and config. It applies only once the project has a wrangler config. | The Cloudflare spike |
| `astro`, from [astrolicious/agent-skills](https://github.com/astrolicious/agent-skills) (community) | `npx skills add astrolicious/agent-skills --skill astro --agent claude-code` | Astro conventions, content collections, static output. It tells the agent to check docs.astro.build for current APIs. | After the Astro scaffold |
| `frontend-design`, from [anthropics/skills](https://github.com/anthropics/skills) | `npx skills add https://github.com/anthropics/skills --skill frontend-design` | Layout and visual polish in the build slices | The layout and home slice |
| `web-quality-audit`, from [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) (community) | `npx skills add addyosmani/web-quality-skills` | Lighthouse, accessibility, SEO and Core Web Vitals checks against this doc's targets | The guardrails step |

- **Astro:** I found no official Astro-team skill for building sites, so this one is community-made. Read it first, and drop it if it only repeats the docs.
- **frontend-design:** it pushes for a distinctive look of its own. AGENTS.md must say that the DSC design system tokens win over its taste.
- **Sveltia:** skip the community Sveltia skills. Sveltia is pre-1.0 and the ones I found pin old versions (one cites 0.128.5 as of January 2026, another 0.113.5), so the agent could write outdated config. Point AGENTS.md at Sveltia's own docs and use the `dsc-cms` skill below.

**Matt Pocock's workflow skills.** These shape how the agent works in the repo, not what the site uses. Install the setup skill with `npx skills@latest add mattpocock/skills --skill=setup-matt-pocock-skills`, then type `/setup-matt-pocock-skills` yourself, because the skill is set not to fire on its own.

- **What setup does:** it adds an `## Agent skills` block to AGENTS.md and writes three reference files under `docs/agents/`: the issue tracker, the triage labels and the domain-docs layout. It shows what it found and waits for your confirmation before writing.
- **Run it after AGENTS.md exists,** so it updates your file in place instead of creating a second one.
- **Choose GitHub issues** as the tracker, so each build slice is an issue linked to its PR.
- **Keep one home for decisions.** Some of its skills read `CONTEXT.md` and `docs/adr/`, so decide during setup whether `DECISIONS.md` or `docs/adr/` holds decisions, and don't keep both.
- **Add on demand:** `prototype` (a throwaway prototype before committing to a design, which fits the spikes), `to-issues` (turns the slices into issues; I only saw its name, so read it first), and optionally `grill-with-docs` (an interview to sharpen a plan), `handoff` (a summary for the next session or agent) and `writing-great-skills` (when you write `dsc-design-system` and `dsc-cms`).
- **Skip for now:** `tdd`, `diagnose` and `improve-codebase-architecture` until there is real code and tests, and `triage` until members start filing issues.
- **Version drift:** the seed templates change between versions, so a `docs/agents/` file from an older release can go stale. Pin the version and re-read those files after updating.

**Write two skills yourself.** They carry this doc's decisions, which no downloaded skill knows.

- **`dsc-design-system`:** the Ocean neon tokens, type, motion rules with the reduced-motion fallback, and where Dabby may appear.
- **`dsc-cms`:** the nine collections and their fields, the URL structure, required alt text, and the rule that member names and photos need consent.

**Setup order for the empty repo**

1. Commit AGENTS.md, `docs/` and `DECISIONS.md` from this doc, before installing any skill.
2. Install `setup-matt-pocock-skills` and run `/setup-matt-pocock-skills`. Pick GitHub issues and the decisions location when it asks, then commit what it wrote.
3. Install `cloudflare`, then check which folder the installer used and commit it.
4. Scaffold Astro, then install the `astro` skill.
5. Run the Cloudflare spikes with `wrangler`, then record the results in `DECISIONS.md`.
6. Add `web-quality-audit` in the guardrails step, and `frontend-design` before the first layout slice.
7. Once `tokens.json` exists, write `dsc-design-system` and `dsc-cms`.

**Rules for any skill.** Read its SKILL.md and any scripts before installing; skill directories say plainly that they are not security audits. Record the source and install date in `DECISIONS.md`. Never put secrets in a skill file. Keep the total near ten, and review the list each generation of the web team.

**Prompt pattern for every slice:** read `AGENTS.md` and the relevant `docs/` files; propose a short plan and wait for approval; implement; run the checks; update `docs/` if behavior changed; open a PR that lists assumptions, `TODO` items and the checks run. A slice is done when the build and checks pass, the preview looks right on mobile and desktop, and the docs match the code.

## Content inventory: identity, join and contact

Everything below comes from the live site. It goes into the `site` settings file and the About, Join and Contact pages.

### Hero (Home)

- **Heading:** Build the Future with Data Science
- **Subtext:** Learn, collaborate, and innovate through meaningful experiences, industry exposure, and a supportive community.
- **CTA:** Join Us Now → currently goes to the [BINUS registration form](https://student-activity.binus.ac.id/expo-ok/join/registration/286)

### About

This is a summary only. Copy the full text from the [About Us page](https://student-activity.binus.ac.id/datascienceclub/about-us-3/) when migrating.

- Founded in 2022 as a student organization at Bina Nusantara University.
- Aims to foster innovation, critical thinking and collaboration in data science, bridging academic knowledge and real-world applications.
- Covers machine learning, data analytics and artificial intelligence through workshops, seminars, bootcamps and competitions.
- Collaborates with professionals, companies and other student organizations.
- Emphasizes leadership, teamwork and soft skills through internal programs and mentorship.
- Open to beginners and experienced learners.

### Vision & Mission

Current wording, from the [Vision & Mission page](https://student-activity.binus.ac.id/datascienceclub/vissionmission/):

**Vision:** Become a leading student organization on the data science field that has a positive impact on the industrial world through innovation and achievements.

**Mission:**

1. Facilitate learning through collaboration between members in the data science field.
2. Improving member’s abilities in the field of data science through structured learning activities.
3. Encourage members to take part and achieve achievements in competing various competitions in the field of data science.
4. Connecting members with industry to implement data science by collaboration activities with industry.
5. Educate the general public about the importance of data science through outreach and educational programs.

Suggested English polish for the new site (meaning unchanged; get the board's approval before using it):

**Vision:** To become a leading student organization in data science, creating a positive impact on industry through innovation and achievement.

**Mission:**

1. Facilitate collaborative learning among members in the field of data science.
2. Improve members’ data science skills through structured learning activities.
3. Encourage members to compete and excel in data science competitions.
4. Connect members with industry through collaborative data science activities.
5. Educate the public about the importance of data science through outreach and educational programs.

### Benefits ("Discover Your Potential" → Join page)

| # | Benefit | Description |
| --- | --- | --- |
| 1 | Technical Skill Development | Workshops and technical classes in Python, SQL, Machine Learning, Deep Learning and Statistics |
| 2 | Real-World Projects | Hands-on team projects and case studies |
| 3 | Data Science Competitions | Compete as a team on real-world problems |
| 4 | Professional Networking | Peers, alumni, industry professionals and company partners |
| 5 | Leadership & Organization Experience | Leadership, teamwork, communication and project management through committees |
| 6 | Portfolio Building | Projects, competitions and experience for internship and career applications |
| 7 | Community Service Hours | Earned through PKM and community outreach |
| 8 | SAT Points | Earned through active participation in DSC and university-recognized activities |

### Contact and socials

| Channel | Value |
| --- | --- |
| Email | publicrelation.dsc@gmail.com |
| Instagram | [@dsclub.binus](https://www.instagram.com/dsclub.binus) |
| TikTok | [@dsclub.binus](https://www.tiktok.com/@dsclub.binus) |
| YouTube | [@datascienceclubbinus](https://youtube.com/@datascienceclubbinus) |
| LinkedIn | [Data Science Club BINUS University](https://www.linkedin.com/company/data-science-club-binus-university/) |
| Campuses | BINUS @Alam Sutera, BINUS @Kemanggisan (the Contact page lists Kemanggisan only) |

The current site has no phone, WhatsApp, named contact person or contact form. Consider adding a partnership-enquiry contact for companies.

## Content inventory: team, alumni, events and articles

The current site holds 16 board members, 5 alumni testimonials and about 27 events from June 2024 to October 2026. Each event becomes one `events` entry on the new site.

### Current board (from the [People page](https://student-activity.binus.ac.id/datascienceclub/people/))

| Name | Role | Division |
| --- | --- | --- |
| Darren Ritz Junaidi | General President | Executive |
| Aullya Nadine Kuswandi | General Secretary | Executive |
| Avellino Lateryan Dega | General Treasurer | Executive |
| Hans Richard Djojosantoso | Head of Education and Development | Education and Development |
| Marcell Hermawan Kristianto | PIC Competition | Education and Development |
| Wilson Iskandar | PIC Training | Education and Development |
| Alif Akbar Hafiz | PIC Research | Education and Development |
| Eugene Gabriella Setiawan | Head of Creative and Media | Creative and Media |
| Alverino Christopher Elvan Vallerio | PIC Social Media | Creative and Media |
| Matthew Owen Gunawan | PIC Video Creator | Creative and Media |
| Anang Tantowi | PIC Graphic Design | Creative and Media |
| Alexandro Theo | Head of Human Capital | Human Capital |
| Muhammad Hylmi Razzan | PIC Human Resource Development | Human Capital |
| Giovanni Yuvens Setiawan | PIC Event Organizer | Human Capital |
| Annabelle Frederica Suryana | Head of Public Relation | Public Relation |
| Jocellyn Jonathan | PIC Community Collaboration | Public Relation |

Division grouping is inferred from the order and titles on the site; confirm it with the board. Generation and period aren't shown on the site, so they're still to be filled in.

### Alumni testimonials

| Name | Former DSC role | Now | Gist |
| --- | --- | --- | --- |
| Min Shun | President, 2025–2026 | Data Scientist @ Kalbe Consumer Health | Communication, time management, lasting experiences |
| Justin Hartanto Widjaja | Treasurer, 2025–2026 | Learner @ Apple Developer Academy 2026 | How an organization runs; building relationships |
| Kimberly Kayla Dewi | Head of Human Capital, 2024–2025 | Data Analyst Intern @ Cyberindo Aditama (CBN) | Collaboration, event management, empathetic leadership |
| Dave Christian Thio | PIC Research, 2024–2025 | Full Scholarship Awardee @ Tsinghua University | Pointed him to AI/data science; connections led to internships |
| Rafael Nicholas Tanaja | Founder & President, 2023–2024 | Business Intelligence Analyst @ Tiket.com | Public speaking, teamwork, collaboration |

The gist column is a summary. Copy the full quotes from the homepage, and check each alumnus's current role before launch.

### Events and articles (newest first)

Dates come from the article URLs. Where there's only a gallery entry, the date is the photo upload month (marked \~), which may not match the event date.

| Date | Event | Type | Article | Photos |
| --- | --- | --- | --- | --- |
| 2026-10-10 | Welcoming Party DSC 2026 – Gen 5 | Social | [post](https://student-activity.binus.ac.id/datascienceclub/2026/10/10/welcoming-party-dsc-2026-gen-5/) |  |
| 2026-10-10 | Satria Data 2026 Participation | Competition | [post](https://student-activity.binus.ac.id/datascienceclub/2026/10/10/satria-data-2026-participation/) |  |
| 2026-08-21 | EXPO DSC 2026 | Expo | [post](https://student-activity.binus.ac.id/datascienceclub/2026/08/21/expo-dsc-2026/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/expo-dsc-2026/) |
| 2026-06-19 | LDKCP 2026: Rise to Lead, Build to Last | Leadership | [post](https://student-activity.binus.ac.id/datascienceclub/2026/06/19/ldkcp-2026-rise-to-lead-build-to-last/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/ldkcp-2026-rise-to-lead-build-to-last/) |
| 2026-05-27 | DSC x Ureeka Workshop 2026: Bridging Machine Learning and Real-World Deployment | Workshop | [post](https://student-activity.binus.ac.id/datascienceclub/2026/05/27/dsc-x-ureeka-workshop-2026-bridging-machine-learning-and-real-world-deployment/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/dsc-x-ureeka-workshop-2026-bridging-machine-learning-and-real-world-deployment/) |
| 2026-05-03 | Outventure DSC 2026: Thrive as One | Outing | [post](https://student-activity.binus.ac.id/datascienceclub/2026/05/03/outventure-dsc-2026-thrive-as-one/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/outventure-dsc-2026-thrive-as-one/) |
| 2026-04-10 | LDKA Batch 2: Strengthening Leadership Foundations | Leadership | [post](https://student-activity.binus.ac.id/datascienceclub/2026/04/10/ldka-batch-2-strengthening-leadership-foundations-building-collaboration-and-growth/) |  |
| 2026-03-10 | DSC Journey: Company Visit to Blibli HQ – Data Science in E-Commerce | Company visit | [post](https://student-activity.binus.ac.id/datascienceclub/2026/03/10/dsc-journey-company-visit-to-blibli-headquarters-data-science-in-the-e-commerce-industry/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/dsc-journey-company-visit-to-blibli-headquarters-data-science-in-the-e-commerce-industry/) |
| 2026-02-10 | PKM: Sharing Knowledge, Creating Impact | PKM | [post](https://student-activity.binus.ac.id/datascienceclub/2026/02/10/pkm-sharing-knowledge-creating-impact/) |  |
| 2026-01-26 | LDKA 2025: Igniting Leadership Foundations | Leadership | [post](https://student-activity.binus.ac.id/datascienceclub/2026/01/26/ldka-igniting-leadership-foundations-building-character-vision-and-commitment/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/ldka-2025-igniting-leadership-foundations-building-character-vision-and-commitment/) |
| 2026-01-01 | DSCO The Great Data Heist: Unmasking the Hidden Truth | Competition | [post](https://student-activity.binus.ac.id/datascienceclub/2026/01/01/dsco2025/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/dsco-the-great-data-heist-unmasking-the-hidden-truth/) |
| 2025-11-11 | Seminar Data-Driven Careers: Opportunities in the Age of AI | Seminar | [post](https://student-activity.binus.ac.id/datascienceclub/2025/11/11/seminar-2025/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/seminar-data-driven-careers-opportunities-in-the-age-of-ai/) |
| 2025-10-15 | Welcoming Party – Data Science Club Gen 4 | Social | [post](https://student-activity.binus.ac.id/datascienceclub/2025/10/15/%f0%9f%8e%89-welcoming-party-data-science-club-gen-4-%f0%9f%8e%89/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/welcoming-party-data-science-club-gen-3/) (labelled Gen 3) |
| 2025-10-02 | DSC EXPO 2025 | Expo | [post](https://student-activity.binus.ac.id/datascienceclub/2025/10/02/dsc-expo-2025/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/dsc-expo-2025/) |
| 2025-09-06 | LDKCP Gen 3: Rise to Lead, Build to Last | Leadership | [post](https://student-activity.binus.ac.id/datascienceclub/2025/09/06/ldkcp-gen-3-rise-to-lead-build-to-last/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/ldkcp-gen-3-rise-to-lead-build-to-last/) |
| 2025-07-04 | Outventure 2025: Beyond Boundaries | Outing | [post](https://student-activity.binus.ac.id/datascienceclub/2025/07/04/outventure-2025-beyond-boundaries/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/outventure-2025-beyond-boundaries/) |
| \~2025-05 | Waktu DSC Berbuka (WDB) | Social |  | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/waktu-dsc-berbuka/) |
| 2025-03-22 | Company Visit to DKatalis: Data Science in Jago App's Features | Company visit | [post](https://student-activity.binus.ac.id/datascienceclub/2025/03/22/company-visit-to-dkatalis-data-science-in-jago-apps-features/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/dscj-dkatalis/) |
| 2025-03-22 | LDKA: Echoes of Influence – Crafting Impactful Communication for Leaders | Leadership | [post](https://student-activity.binus.ac.id/datascienceclub/2025/03/22/ldka-echoes-of-influence-crafting-impactful-communication-for-leaders/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/ldka-gen3/) |
| 2025-01-13 | DSC Odyssey: Empowering Data Scientist in the Deep Learning Realm | Workshop | [post](https://student-activity.binus.ac.id/datascienceclub/2025/01/13/dsc-odyssey/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/dsc-odyssey-empowering-data-scientist-in-the-deep-learning-realm/) |
| \~2024-12 | PKM Data Science Club 2024 | PKM |  | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/pkm-data-science-club-2024/) |
| 2024-10-21 | Seminar “Unveiling AI Magic in Data Science for the Next Generation” | Seminar | [post](https://student-activity.binus.ac.id/datascienceclub/2024/10/21/seminar-unveiling-ai-magic-in-data-science-for-the-next-generation/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/seminar-unveiling-ai-magic/) |
| \~2024-10 | Data Science Club Welcoming Party Gen-3 | Social |  | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/data-science-club-welcoming-party-gen-3/) |
| \~2024-09 | Data Science Short Course by Prof. Jennifer Widom | Workshop |  | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/data-science-short-course-by-prof-jennifer-widom/) |
| 2024-08-03 | LDKCP Gen-2: Uncharted Leadership – The Path to Leadership Mastery | Leadership | [post](https://student-activity.binus.ac.id/datascienceclub/2024/08/03/ldkcp-gen2/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/ldkcp-gen-2/) |
| 2024-06-25 | DSC Cascade: Navigating the Social Data Seas | Event | [post](https://student-activity.binus.ac.id/datascienceclub/2024/06/25/dsc-cascade-navigating-the-social-data-seas/) | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/dsc-cascade-navigating-the-social-data-seas/) |
| \~2024-03 | Outventure 2024: Beyond Boundaries | Outing |  | [gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/outventure-2024-beyond-boundaries/) |

Issues to fix while migrating:

- The 2025-10 welcoming party gallery is titled "Gen 3" but sits next to the Gen 4 article. It's likely mislabelled.
- The event type is my guess from each title. Have the event organizer confirm it, especially for DSCO and DSC Cascade.
- Only the "DSC Program" category archive was readable. Satria Data (Join Competition) and the Ureeka workshop (Education Program) are tagged differently on the homepage. Check the other category archives for posts missing from this list.

## Roadmap and open questions

Build a working prototype on a free `pages.dev` URL first, then buy the domain and ask BINUS for the redirect once the board has seen it.

1. **Lock the content model.** Agree on the collections, the event modules, the department list and the event types.
2. **Wireframe the Home page and the event template on paper.**
3. **Fill in the Asset links table**, then copy compressed versions of the first few events' photos into the repo.
4. **Scaffold Astro with real content.** Migrate 3–4 events, the board, the testimonials and the `site` settings from this inventory.
5. **Add Sveltia CMS with GitHub OAuth.** Have a non-developer duplicate a preset and publish an event end to end.
6. **Build the contact endpoint** (Resend sandbox first) and add Cloudflare Web Analytics.
7. **Migrate the rest of the content.** Keep the old slugs.
8. **Launch.** Buy the domain, connect it to Cloudflare Pages, verify it in Resend, set up Search Console and the sitemap, request the redirect, and update the social bios.
9. **Write the handover.** Write docs/HANDOVER.md as described in Website handover. Start it during the prototype and update it as you build, and create the restricted note in the Drive folder 10\_Website.

### Open questions

- [x] **Ask the official website handler about SAT points.** Answered (December 2026): new members must register through the official BINUS website. `/join` stays as our page and its button links to the official form, set in the CMS.
- [ ] **Find interactive, serverless showpieces for the site.** They must run entirely in the browser, with no backend. Starting ideas: an in-browser ML demo (TensorFlow.js or ONNX Runtime Web), a Python cell running on Pyodide, a live D3 or Observable Plot chart of club stats, a scroll-driven data story, a WebGL particle hero.
- [ ] Is there an existing DSC gmail account?
- [ ] Fill in the Asset links table (links, owners).
- [ ] **Domain: planned `dscbinus.com` (not yet bought).** Check it's available on a registrar the club can pay from, and register it to the club account. Because the name contains "binus", confirm with BINUS that using it is allowed (see the next item). If not, fall back to a name without "binus".
- [ ] Does BINUS allow the logo and name on an external domain, including "binus" in the domain name itself? Does it need student affairs approval?
- [ ] Can the student-activity admins add a 301 redirect, or at least a link to the new site?
- [ ] Create the Resend account with the club email. Verify the domain once it's bought.
- [ ] Get each member's consent before turning on their WhatsApp or LINE link, and decide which roles show contacts by default.
- [ ] Who are the first CMS editors, and do they all have GitHub accounts?
- [ ] Is the alumni testimonial consent fine for reuse on a new site?
- [ ] Is there a design system or brand guide (colors, logo files, fonts) to follow?
- [ ] **Confirm the org repo deploys on Cloudflare Pages.** The decision is one public org repo (see Website handover). Cloudflare's GitHub app should deploy org repos, public or private, so check it in the prototype.
- [ ] **Read Cloudflare's terms and plan limits.** Check once for any non-commercial limit, and confirm the free plan's build limit (500 a month) and seats when the club account is set up.
- [ ] **Choose Pages or Workers with static assets.** Create the project in the Cloudflare dashboard, use whichever it recommends for new projects, and record the choice in `DECISIONS.md`.
- [ ] Create the club Google Group and the Drive folders owned by the club account, share them with the group, and confirm a regular (non-admin) member can open them.
- [ ] Set up a shared password manager under the club account for the handover. Turn on 2FA for dev.dsc@gmail.com first, and add a recovery phone or email that belongs to the club, not a person who will graduate.

### Sources

Content was read from the current site's [homepage](https://student-activity.binus.ac.id/datascienceclub/), [About Us](https://student-activity.binus.ac.id/datascienceclub/about-us-3/), [Vision & Mission](https://student-activity.binus.ac.id/datascienceclub/vissionmission/), [Contact Us](https://student-activity.binus.ac.id/datascienceclub/contact-us/), [Gallery](https://student-activity.binus.ac.id/datascienceclub/gallery/) (3 pages) and the [DSC Program archive](https://student-activity.binus.ac.id/datascienceclub/category/dsc-program/) (3 pages). Free-tier limits come from Resend's [quota docs](https://resend.com/docs/knowledge-base/account-quotas-and-limits), Vercel's [Web Analytics pricing](https://vercel.com/docs/analytics/limits-and-pricing) and the [Hobby plan docs](https://vercel.com/docs/plans/hobby).

Hosting: Cloudflare's guidance to [start new projects with Workers](https://blog.cloudflare.com/full-stack-development-on-cloudflare-workers/) and its [Pages to Workers migration guide](https://developers.cloudflare.com/workers/static-assets/migrate-from-pages/). The Vercel links above are what the comparison was made against.
