# Design

Theme: **Ocean neon** (from Home option C), dark only. Source of truth: the [DSC BINUS design system](https://claude.ai/artifact/9EjddNo9PM7R542cSmcCcW). Its tokens become CSS custom properties in `src/styles/tokens.css`; use only those tokens for color, type, spacing and motion. When a skill or library suggests a different look, these tokens win.

> **Reference export caveat:** `_design_refrence/ds/dsc/tokens.json` and `bundle.css` are still the earlier *Obsidian Terminal* palette (electric blue, Instrument Serif / Geist). The `.dc.html` page mockups layer Ocean neon values on top. Use the values in this file and in the design system artifact, not the exported `tokens.json`. `src/styles/tokens.css` is generated from the live design system's `tokens.json` (version 3, Dec 2026); when the design system changes, regenerate it rather than editing values by hand.

Mood: thrilling, exciting, professional. Style: editorial and simple (short headlines, little copy), glass panels over an ocean-blue gradient, neon used as light, not paint. Sharp corners. Airy density. References: bncc.net, graphify.com, jeppesen.dev.

Mockups for every page are in `_design_refrence/*.dc.html` (view through a local web server).

## Color

Every page runs a vertical gradient `surface-ocean` → `surface-deep` → `surface-deeper` at the footer.

| Token | Value | Use |
| --- | --- | --- |
| `surface-ocean` | `#0f6c9c` | Top of gradient, section base |
| `surface-deep` | `#0b5684` | Middle of gradient, body background |
| `surface-deeper` | `#083f63` | Footer, floating layers (hover previews, Dabby's bubble, code blocks) |
| `surface-raised` | `#1a77a3` | Photo placeholder gradient only |
| `surface-glass` | `rgba(246,255,255,0.05)` | Glass panels, 6px backdrop blur |
| `surface-hover` | `rgba(246,255,255,0.08)` | Hovered rows, ghost buttons |
| `text-primary` | `#f6ffff` | Headlines, active states, primary button fill, focus outline |
| `text-secondary` | `#d6f3ff` | Running copy, leads |
| `text-muted` | `#c2eaf8` | Uppercase labels and metadata (small labels only on `surface-ocean`) |
| `neon-cyan` | `#22d3ee` | Glows, cursor ring, progress bar, focus halo; as text only ≥ 24px |
| `neon-ice` | `#67e8f9` | Inner neon halo, hover glows |
| `line-subtle` / `line-strong` | white-cyan 24% / 35% | Decorative hairlines, dividers |
| `line-control` | `rgba(246,255,255,0.7)` | Control edges at rest |
| `on-light` | `#083f63` | Ink on the white primary button |
| `dabby-orange` / `dabby-amber` | `#ff9f1c` / `#ffc478` | Dabby only, decorative, never text |
| `status-error` | `#ffe1e6` | Errors, "Registration closed", always also in words |

No success/warning colors: write states in words ("Registration open", "Closing soon"). Shadows are tokens: `glow-sm`…`glow-lg`, `glow-panel`, `focus-halo`, `neon-text`, `legible-text`.

Reading pages sit on `surface-deep` or `surface-deeper`; on `surface-ocean`, `text-secondary` is only 5.0:1 and `text-muted` 4.5:1.

Flagship event themes keep every text color and surface; the theme's `accent` (a token name: `neon-cyan`, `neon-ice`, `dabby-orange`, `dabby-amber`) becomes `--accent` on the event page and only feeds decoration: hero glow, section hairlines, side-panel glow, the background pattern (grid / scanlines / dots) and scan lines. Orange accents are therefore never text (D33). `fonts: mono-display` sets headings in JetBrains Mono.

## Typography

Space Grotesk (UI and display) and JetBrains Mono (code only), self-hosted variable `woff2` (latin + latin-ext) in `src/assets/fonts/`, loaded through the Astro Fonts API (`astro.config.mjs`) as `--font-sans` and `--font-mono`, with generated metric fallbacks. SIL OFL (confirm at source). No third-party font CDN.

| Role | Weight | Sizes (desktop / < 640px) |
| --- | --- | --- |
| Hero mark | 600 | `display-mark` 21vw (300px at 1440), always neon |
| Display | 600–700 | `display-xl` 128 / 56px; `display-outline` min(13vw, 17vh), outlined, uppercase (EVENTS, JOIN, PUBLISH) |
| Headlines | 500–600 | `headline-xl` 70 / 32px, `headline-lg` 48px, `headline-md` 34px, `headline-sm` 22px |
| Figures | 600 | `figure-xl` 96px, tabular numerals, counts up |
| Body | 400 | `body-lg` 20/30, `body-cycle` 22/30, `body-md` 17/28, `body-sm` 15/22; measure ~38rem |
| UI / labels | 500–600 | `ui-md` 16px buttons, `ui-sm` 13px nav; `label-md` 12px, `label-sm` 11px, `label-wide` 15px; uppercase, wide tracking |
| Code | 400 | `code-md` 14/24, `code-sm` 13/22 |

## Layout

- Outer margin 3rem / 2rem / 1.25rem (desktop / tablet / mobile); gutters 2rem / 1.5rem / 1rem.
- Home is full-bleed inside the margin; long pages cap at 1200px, prose at 38rem.
- Spacing: `space-xs` 0.5rem, `sm` 1rem, `md` 1.5rem, `lg` 2.5rem, `xl` 4rem, `2xl` 6rem, `3xl` 9rem (desktop section padding). Sections separate by space and `line-strong` hairlines, not boxes.
- `radius-0` everywhere; only the cursor, network nodes and legend dots are round.

## Components

Rebuild as Astro components from the tokens (the design system bundle is React; do not ship React): `Button`, `Chip`, `Input`, `Card`, `Table`, `Checkbox`, `Radio`, `CodeBlock`, `Reveal`, `Stats`, plus `.dsc-neon` and `.dsc-label`.

- **Header:** always visible. Over the hero: logo, uppercase `ui-sm` links, small "Join us" button. After the hero: floats as text only with `legible-text` shadows, `glow-sm` progress bar on top, square section dots at the right edge on wide screens.
- **Buttons:** primary = solid `text-primary` block, `on-light` ink, `glow-lg` on hover; outlined/ghost use `line-control` and `surface-hover`. Magnetic drift toward the cursor. Disabled state: not yet defined.
- **Cards/panels:** `surface-glass`, 6px blur, `line-strong` border; hover → `text-primary` border + `glow-panel`, slight tilt and glare. Photos square in a `line-strong` frame, unclip from the bottom.
- **Footer:** on `surface-deeper`. Layout not yet defined in the design system; built from the Research mockup (nav, socials, giant "DSC BINUS" wordmark, copyright, campuses, email).
- **Icons:** none chosen. Use typographic arrows (→ ←), square marks for status/bullets, network node shapes in legends. No emoji. Pick a line icon set before adding icons.

### Shared page shell (build first)

Site header and footer; page hero (section label like "(01) Research", letter-rise title, one lead line, optional cycling word); list row (hairline, hover glow, cursor-following preview card, arrow); filter chips; glass card; detail layout (narrow reading column + sticky side panel).

Built in slice 7 (issue #8), in `src/components/shell/`: `SiteHeader`, `SiteFooter`, `PageHero`, `SplitTitle` (letter rise; screen readers get the plain text once), `ListRow` + `RowPreview`, `FilterGroup` (toggle buttons with `aria-pressed`), `GlassCard`, `Chip`, `StatusBadge`, `Button`, `DetailLayout`, `ScanLine` (slice 9; the glowing rule that opens a section), `Dabby`. `src/layouts/PageShell.astro` wraps every page (Home too, since slice 8) with them plus the page wipe, custom cursor and ambient light; `src/scripts/motion.ts` is the single animation loop. Elements opt in with attributes: `data-reveal="up|chars|line|scramble|photo"` (`photo`: the frame clips, its child and the image counter-move so the picture is uncovered from the bottom; transform only), `.tilt`, `.magnet`, `data-cursor="Label"`, `data-label` (wipe text); a canvas sets the labelled cursor with `setCursor()`.

- Header and footer link only to pages that exist (`src/lib/nav.ts`); each page slice adds its link. Below 640px the header keeps only the logo and "Join us" (mockup). "Join us" links to `/join` (slice 13); the register buttons there open `site.joinUrl`.
- Reveals hide content only once JS runs (`html.js`, set inline in the head); reduced motion adds `html.static` before first paint.
- Dabby on inner pages: 64px, lower right, appears once the hero is scrolled past (Browse) or at 70% (Read), greets once, cycles lines on poke. The footer leaves room so he never covers its base row.

## Motion

Motion is the brand: showy, but smooth.

- One `requestAnimationFrame` loop for scroll and cursor, smoothed scroll (lerp ~0.12). Measure layout only on load, resize, font load. Animate only transform, opacity, color, shadows.
- Entrances: letter-by-letter headline rise (`ease-char`, ~40ms/letter; each letter also turns 8° and scales up from 0.88 as the stand-in for the mockup's blur), word-by-word rise for longer text, label scramble, number count-up, lines draw, photos unclip, `Reveal` for other blocks. Delays: `data-d` (ms before an element), `data-step` (ms per letter or word), `data-stagger` on a parent (ms per item, ranked among those revealed together). Stagger 70–140ms; each plays once. On Home the reveals wait for the loader to lift.
- Ignite (`data-ignite`): once revealed, a headline flickers on like a neon sign and settles glowing: two short flashes in under a second, never more than three a second; none with reduced motion.
- Home pinned scenes: statement words light up, featured event cards slide and stop, JOIN scales up.
- Cursor (fine pointers only): 44px glowing ring → 96px disc labelled VIEW / OPEN / POKE over links; hero letters tilt toward it; headline letters near it (`data-prox`, 240px box, 220px falloff) lift, grow a little and glow; buttons and the header's Join us drift toward it. Nothing on touch.
- Page change: deep-blue wipe (`duration-wipe` 700ms). D S C loader with 000–100 counter on Home only.
- Ambient: faint cyan cursor spotlight, large atom outline rotating at 16% opacity, drifting ±30px with the pointer and rising at 0.08× the scroll.
- Durations `duration-fast` 250ms … `duration-slower` 1300ms; easings `ease-out`, `ease-in-out`, `ease-char`, `ease-spring`.
- **`prefers-reduced-motion`:** everything shows at once; no pins, cursor, counting, flicker or Dabby flight.
- Risk: test on a mid-range phone early; trim effects on inner pages if Lighthouse performance drops below target.

### Motion levels

| Level | Pages | Gets |
| --- | --- | --- |
| Show | `/` | Everything: loader, pinned scenes, data network, Dabby's journey |
| Browse | `/research`, `/projects`, `/events`, `/articles`, `/team`, `/team/<dept>`, `/about`, `/join` | One opening moment, reveals, one signature interaction, cursor effects on cards/rows; no loader, no long pins |
| Read | all `<slug>` detail pages, `/people/<slug>`, `/contact`, `/assets`, `/about-site` | Reveals only; prose never moves |

All levels keep the floating header, page wipe, custom cursor, progress bar, footer, and reduced-motion support.

### Signature interactions

| Page | Presentation | Signature |
| --- | --- | --- |
| `/research` (pilot) | Hero: small data network, one node per publication (filled = verified, ring = unreviewed); featured glass card; filter chips (year, type, keyword, status) over rows with abstract preview; "How we verify" as two labelled cards (Verified, Unreviewed); outlined PUBLISH with four submit steps + form button | Network nodes: hover shows title, click opens |
| `/research/<slug>` | Abstract column on `surface-deep`; sticky panel with PDF/DOI, keywords, badge; Cite box (APA/BibTeX tabs, copy → "Copied"); related rows | — |
| `/projects` | Same pattern; covers unclip upward; stack chips. Detail: problem, data, approach, result | Scan line draws between case-study sections |
| `/events` | Upcoming in a sideways card strip (scroll-snap, prev/next; not pinned, since Browse has no long pins); past as rows grouped by year, the outlined year filling with neon as it scrolls in | Running chip + countdown for "Registration closes" |
| `/events/<slug>` | Hero (from the `hero` module or a default), body and modules in the reading column, numbered (01)…; sticky panel with facts, the running chip and a Register button | — |
| `/articles` | Featured article + rows; detail is the calmest page | Reading progress bar |
| `/team`, `/team/<dept>` | Departments as glass cards; head, members, past generations | Portrait cards tilt; department names light up on scroll |
| `/people/<slug>` | Photo, role history rows, publications, contacts | Reveals only |
| `/about` | Pinned vision with words lighting up, numbered missions, values as glass cards | Partners marquee |
| `/join` | Most energetic inner page: cycling line, three tier cards, registration steps lighting in order | Pinned JOIN at the end; Dabby's biggest appearance |
| `/contact`, `/assets`, `/about-site` | Underline inputs that glow on focus, file rows | None |

### About and Join (slice 13, issue #14)

Both are Browse pages; `src/scripts/scenes.ts` runs their one pinned scene each and the cycling line on the shared loop (same `html.pins` rule as Home: screens ≥ 520px tall, no reduced motion).

- `/about`: hero with figures (founded, missions, campuses), who we are, pinned vision (`site.vision`, words light up), numbered missions, values as glass cards, campus cards, partners marquee (names from `site.partners`, a plain list for screen readers, pauses on hover, still with reduced motion), call to `/join`.
- `/join`: cycling line and "Register on BINUS", why join (`site.benefits` as glass cards), three Tier cards (Member gets the BINUS button; Activist and Pengurus show their open Recruitment or "No open recruitment right now" + Instagram), how to register (`site.joinSteps`, then "Go to the BINUS site"), alumni quotes (published testimonials), FAQ (`site.joinFaq`, native `<details>`), pinned JOIN scaling up with Dabby at 96px beside it.
- Sections without content (values, partners, benefits, steps, alumni, FAQ) are left out and the numbering follows (`sectionNumbers()` in `src/lib/join.ts`).

### Team and Profiles (slice 12, issue #13)

`/team` and `/team/<dept>` are Browse pages, `/people/<slug>` is a Read page. Portraits are `PersonCard` (`src/components/team/`): 4:5 photo or outlined initials, name, role, tilt; the whole card links the Profile.

- `/team`: hero lead from content (`teamLead()`), the Executive first as the core board (large cards), then each active Department as a glass card (logo and description only when set, member count, "Department page") with its current people, Head first. Names light up on scroll (`LitName`: a neon layer fades in over a normal-contrast name; fully lit with reduced motion). Alumni by period with a period filter (only with two or more periods); "Earlier boards are being added." while there are none. Join block last.
- `/team/<dept>`: one page per Department, retired ones too. Head (the current person whose role starts with "Head of"; the Executive has none), current people, past generations by period (alumni plus `history[]` entries), events it runs (`events.department`, linking `/events/<slug>`). Empty sections say so in words.
- `/people/<slug>`: portrait, status in words (Current board / Alumni), role line, facts (each left out when empty), bio only when set, "Get in touch" only when a contact is visible, role history table, Record (committee roles from event Committee modules, publications via `authors`), others from the same Department. `noindex` unless `indexable`.
- Names link to Profiles wherever a `people` relation appears: Committee module, Research authors, article author, project team, the `/about-site` web team.

## Home hero

Giant neon D S C letters, spaced subtitle DATA SCIENCE CLUB · BINUS, a live data network behind, cycling line "We [learn | build | compete | connect | grow] with data." Headline may be "Build The Future With Data Science".

Built in slice 8 (issue #9), in `src/components/home/` with `src/scripts/home.ts` (pure math in `src/lib/home.ts`, unit-tested). Home uses `PageShell` with `level="show"`.

- **Loader:** D S C with a 000–100 counter, once per tab session (`sessionStorage` `dsc-loader`); not when arriving through the page wipe, never with reduced motion or without JS. `LoaderGate` decides in the head before first paint; a CSS timeout lifts it after 5s if the script never runs. The hero letters stay painted under it (LCP).
- **Hero:** lead from `site.tagline` + `site.founded`, campuses from `site.campuses`. Network nodes are real content only, up to 12 balanced across the kinds that have content (`pickNetworkNodes` in `src/lib/network.ts`): featured events (`/events/<slug>`), active Departments (`/team/<slug>`), published Projects (`/projects/<slug>`) and Publications (`/research/<slug>`). Every node opens its page. Kinds differ by shape, not color alone: Events filled, Departments filled ice, Projects ring, Publications ring with a dot; the legend lists the kinds present. Labels on the canvas from 640px.
- **Network behavior (fine pointer, motion on):** dust leans toward the pointer and draws lines to it within 190px; data nodes are pulled toward it within 160px, pulse, and join to nodes of the same kind with dashed lines. Hovering a node shows a tip (kind, name, "Click to open.") and the "Open" cursor; clicking opens the page through the wipe. Clicking empty hero space throws 36 sparks and a shockwave that pushes dust within 260px (drawn on the same canvas, capped). The hint reads "Hover a node to explore. Click anywhere else for sparks."; on touch it reads "Tap a node to open." and there is no tip or sparks. Keyboard: one link per node (visible on focus), and focusing it lights the node. Dust is denser from 900px wide.
- **Sections, in order:** (01) statement = `site.heroText`, pinned, words light up; (02) numbers derived from content (`site.founded`, published events, current board, campuses; a zero is left out), counting up; (03) featured events, pinned: up to four upcoming then recent published events (recruitment excluded), sliding sideways and stopping, prev/next and one bar per card; (04) why join = `site.benefits`; (05) open recruitment (`getOpenRecruitment()`; otherwise "No open recruitment right now" + Instagram); (06) alumni from published testimonials, with a marquee of where they went; (07) JOIN, pinned, scales up. Sections with no content (events, why join, alumni) are left out and the numbering follows. Event cards and benefit rows are not links until `/events` and `/join` exist; "Partner with us" opens `/contact?type=Partnership#message`.
- **Section dots:** plain in-page links (work without JS), from 1024px.
- **Dabby's journey:** from 1280px he flies between one right-edge waypoint per section with that section's line; below 1280px and with reduced motion he waits in the lower-right corner until the hero is passed. A footer waypoint closes the tour ("See you at the next event!"), over the empty right side of the footer, clear of its links. Pokes spin him, burst about 40 sparks and tell a fact (announced in a polite live region; the bubble itself is decorative). **Aura (D40):** a holographic aura of CSS rings (tilted, turning at different speeds and directions), HUD ticks and orbiting bits wraps him, subtle at rest and brighter while he flies fast and for about a second after a poke (`--aura` 0 to 1, from `src/lib/dabby.ts`, written only when its snapped value changes); below 1280px it is one ring and two bits. The burst is about 40 DOM particles moved by a CSS transform animation, created on the poke and removed after 1.5s; a short trail of six dots follows him while he flies fast. All of it is `aria-hidden`, takes no pointer events, animates only transform and opacity, and is off with reduced motion (no aura, burst or trail). No full-screen dust or aura canvas (performance).
- **Reduced motion:** no loader, pins, counting, flicker, cycling or flight; the network is drawn once; every word is lit.
- **Pins** need a screen at least 520px tall (`html.pins`, set by `home.ts`); on a landscape phone the scenes flow normally so their controls are never clipped. While the loader shows, the page behind it is `inert`.
- **Latest articles** (PLAN.md, Home row) is left out until there are published articles and an `/articles` page (slice 11). Socials are in the footer.
- **Section effects (D40):** *Numbers*: each card is a button (click, Enter or Space) that replays its count-up, and tilts up to 7° with a bright glare (`data-tilt="7"`; other cards stay at 3°); with reduced motion the buttons are hidden. *Events*: a card's photo is uncovered by a panel that slides up (`scaleY`), then its meta and title rise 450ms later, 140ms apart per card; the whole card tilts with glare; EVENTS widens through the pin by moving each letter outward from the centre (transform, never letter-spacing); the "01 / 04" counter is a polite live region that speaks once the scene settles. *Why join*: the whole row links to `/join`; on hover or focus the scrim and glow show, the row shifts, a "→" slides in and the title scrambles (a decorative copy; screen readers get the plain title). *Alumni*: rows shift, get a faint panel, a name glow and an arrow on hover only (they are not links, so no focus stop); the marquee runs on the frame loop, faster and in the scroll's direction as you scroll, only near the screen, with a glow on the hovered name. *Footer*: the DSC BINUS letters lift 14%, turn 4° and glow on hover; links glow on hover and focus. With reduced motion rows do not shift and the marquee is a static wrapped list.
- Motion brought back from the mockup (D40): staggered entrances, letter and word reveals, ignite, letter proximity glow on the "Eight reasons" and JOIN headlines, atom parallax. Left out: hover tooltips on benefits and alumni, the marquee skew with scroll speed, the full-screen dust canvas. Blur and `clip-path` stay out (D32); transform/opacity stand-ins replace them.

## Logo and mascot

- `dsc-logo-dark.png` directly on the ocean, no plate: 44px tall in the header, 28px when floating. `dsc-logo.png` (navy) on light grounds only. Also `dsc-ukm-binus-lockup.png`.
- **Dabby** (`dsc-mascot-dabby-hologram.png`, plus dark and original versions): on Home floats beside content, follows the scroll, one short line per section in a speech bubble (the last at the footer), a holographic aura, reacts when poked with a spark burst; ≤ 96px wide, kept to the edges, never over a headline or button. On inner pages he stays ~64px in a lower corner with one page-specific line and the poke reaction; on Read pages only near the end. Orange belongs to Dabby alone.
- Copy logo and mascot files from the design system; never redraw them.

## Photos

Mostly staged formal portraits of board leaders; candid shots for alumni testimonials; group photos from events.

## Accessibility baseline (requirements)

- Text contrast ≥ 4.5:1 (≥ 3:1 for large text, control borders, focus rings, icons). `text-muted` only for small labels; neon text only ≥ 24px.
- Focus: 2px `text-primary` outline, 4px offset, `focus-halo`, on every interactive element.
- Touch targets ≥ 44px (`touch-target`).
- All animation respects `prefers-reduced-motion`.
- Color never the only signal of state.
- Alt text required on every image.
