# Decisions

One entry per decision. Reversing one needs the web lead's approval and a new dated entry; don't edit past entries except to change their status.

Format: **Decision** — date · status. Reason. Rejected alternatives.

---

### D1. Own domain instead of the BINUS subpage
2026-11 · accepted. Better search visibility and control. Planned `dscbinus.com` (not bought; BINUS must allow "binus" in the name, otherwise fall back to a name without it).

### D2. Astro, plain HTML/CSS/JS
2026-11 · accepted. Static, fast, SEO-friendly; content collections give typed schemas. A React/Svelte island only for one complex stateful widget, with approval. Rejected: a full SPA framework.

### D3. Sveltia CMS
2026-11 · accepted. Git-based, reads Decap config, lighter, built-in image optimizer. Pre-1.0: pin the version. Login through the `sveltia-cms-auth` Worker. Rejected: Decap CMS (more issues), community Sveltia agent skills (pin outdated versions).

### D4. Images in the repo, optimized by Astro
2026-11 · accepted. Nothing external to manage; responsive WebP/AVIF at build. Rejected: images in Google Drive (runtime dependency, permissions break).

### D5. Google Forms for registration and recruitment
2026-11 · accepted. Responses go straight to a linked Sheet, handle spikes, no code to maintain, website collects no personal data. URLs stored in the CMS. Rejected: custom form writing to Sheets via API (service account, spam, load, UU PDP liability). Revisit only for embedded/QR/payment needs.

### D6. Contact form: Astro API route + Resend
2026-11 · accepted. Free tier (100/day), simple HTTP API, no Gmail password stored. Spam: honeypot + Turnstile + zod + rate limit. Fallback: Nodemailer with a Gmail app password.

### D7. Cloudflare Pages hosting
2026-11 · accepted; platform settled by D27 (Workers with static assets). Free, unlimited seats, deploys org repos, also hosts the Sveltia auth Worker and contact route. Use Pages or Workers with static assets, whichever the dashboard recommends at setup; record the result here. Rejected: Vercel Hobby (one seat, non-commercial only, no private org repos; Pro is $20/month), GitHub Pages (no server code, no real redirects/headers).

### D8. One public repo in the club GitHub org
2026-11 · accepted; for now the repo is under a personal account, see D28. Open handover, no cost, survives committee changes. Nothing sensitive ever committed. Account details live in a restricted note in the club Drive. Rejected: private personal repo, mirroring Action.

### D9. Cloudflare Web Analytics
2026-11 · accepted. Free, cookie-free, no consent banner. No other trackers.

### D10. Club account for all website services
2026-11 · accepted. A dedicated club Google account (not the main club Gmail, which is out of storage) owns GitHub org, Cloudflare, registrar/DNS, Resend, Turnstile, Search Console, password manager, Google Group, Drive folders and Forms. The address is in the restricted handover note, not in this repo.

### D11. Own `/join` page, registration on the official BINUS site
2026-12 · accepted. BINUS confirmed new members must register on the official student-activity site. `/join` stays for SEO; its button opens `site.joinUrl`. `joinRedirect` toggle (off by default) for short pushes. Rejected: a bot or script that fills the BINUS form (needs member logins, breaks on changes/CAPTCHA, likely against terms).

### D12. Activist/Pengurus recruitment as events
2026-12 · accepted. `events` with `type: recruitment` and `tier`, using the Registration CTA module, so buttons close on their own and past intakes stay archived.

### D13. One event template with modules; flagship theming + escape hatch
2026-11 · accepted. Fixed core + 27 optional modules. Flagship (EXPO, DSCO, LDKCP): theme presets for editors, showpiece components and per-slug page override for developers.

### D14. CMS-driven digital assets page
2026-11 · accepted. `/assets` lists and links to Drive; access controlled by Drive sharing with a club Google Group; `noindex`. Public brand kit zip in `public/brand-kit/`.

### D15. Research: Forms → review in Sheets → publish via CMS
2026-11 · accepted. Repo is public (unaccepted manuscripts must stay private), Sveltia has no review queue and no per-collection permissions. Only accepted work enters the repo.

### D16. Flat member URLs and department pages
2026-12 · superseded by D22 (path only). `/members/<slug>` for life (people change departments, become alumni); departments at `/team/<department>`.

### D17. Ocean neon design system
2026-12 · accepted. Replaces the earlier Obsidian Terminal palette. See [DESIGN.md](DESIGN.md).

### D18. Home C is the show, inner pages are tools
2026-12 · accepted. Three motion levels (Show / Browse / Read). `/research` is the pilot inner page.

### D19. Handover split by sensitivity
2026-11 · accepted. Public `docs/HANDOVER.md` in the repo; account details in a restricted note in the club Drive folder `10_Website`; secrets only in the password manager.

### D20. Agent instructions
2026-12 · accepted. One short `AGENTS.md` (hard rules inside), `CLAUDE.md` imports it, details in `docs/`. This file is the single home for decisions (no separate `docs/adr/`).

### D21. Collection for people is `people`, not `members`
2026-12-05 · accepted. "Member" is the entry Tier (GLOSSARY.md); the collection holds everyone with a Profile, including Pengurus and Alumni. Profile URLs move to `/people/<slug>` (D22). Rejected: keeping `members` and accepting the overlap.

### D22. Profile URLs at `/people/<slug>`
2026-12-05 · accepted. Supersedes the `/members/` path in D16; everything else in D16 stands. Matches the `people` collection (D21), keeps "Member" for the Tier, and mirrors the old site's `/people/<name-slug>/`, so old Profile links map by path. Rejected: `/members/<slug>` (reads as the Member tier only).

### D23. Scaffold: Astro 7, exact pins, Astro Fonts API, generated tokens
2026-12-05 · accepted. Astro 7.4.14, `@astrojs/check` 0.9.12 and TypeScript 6.0.3 pinned exactly (TypeScript 7 is outside `@astrojs/check`'s supported range). Fonts are self-hosted through the Astro Fonts API from `src/assets/fonts/` (preload + metric fallbacks; Astro recommends against `public/`). `tokens.css` is generated from the live design system's `tokens.json`. npm is the package manager. Rejected: hand-written `@font-face` in `public/fonts/` (no fallback metrics), shipping the design system's React bundle.

### D24. Guardrail tooling
2026-12-05 · accepted. Prettier (+ Astro plugin) and ESLint 10 flat config (typescript-eslint, eslint-plugin-astro with `eslint-plugin-jsx-a11y-x` strict rules, since `eslint-plugin-jsx-a11y` doesn't support ESLint 10); Playwright smoke tests; `@lhci/cli` with mobile emulation; lychee for internal links; gitleaks as a checksum-verified binary in CI and an optional local pre-commit hook; Dependabot security updates only. Markdown is not Prettier-formatted (table padding makes noisy diffs). New tools are pinned to the newest release at least two weeks old. Rejected: husky/lint-staged (extra dependencies for one hook), the gitleaks GitHub Action (needs a license for organizations), uploading Lighthouse reports to public storage.

### D25. Content seed: optional images, draft events, flagged fixtures
2026-12-05 · accepted. Image fields (event `cover` and `ogImage`, person `photo`, and the rest) are optional until photos exist; alt text is required whenever an image is set, and pages fall back to a design-system placeholder and the `site` default OG image. The 27 old events are seeded as drafts (real title, date and old path; guessed type; `TODO` summary and body) until organizers confirm the type and the recap is copied. Fictional edge-case fixtures live in `_fixtures/` folders and load only in `astro dev` or with `DSC_FIXTURES=1` (CI), never in production. Published entries may not contain `TODO`, and a relation to a missing slug fails the build (Astro's `reference()` alone only logs it). Rejected: placeholder image files committed now; publishing events with `TODO` bodies; fixtures as always-published or always-draft entries.

### D26. Sveltia CMS 5.5.0 and its login (spike, issue #5)
2026-12-05 · accepted (login test pending). Sveltia left beta at 5.0.0 (2026-11-26, semver; it skipped 1.x–4.x), so D3's "pre-1.0" no longer holds; it is still pinned exactly: `@sveltia/cms@5.5.0` from unpkg in `public/admin/index.html`, on `/admin` only (the public site loads no third-party scripts). Login stays on the `sveltia-cms-auth` Worker (D3), now registered as an org-owned **GitHub App** rather than an OAuth app; setup in [CMS-SETUP.md](CMS-SETUP.md). Findings: **editorial workflow is supported** (`publish_mode: editorial_workflow`: one `cms/…` branch and PR per entry; zod rejects empty required fields in drafts) but not enabled, see the open question in ROADMAP. **Fields can't be hidden while a toggle is off** (no such option; Sveltia issues #139, #501): contact and verification value fields stay visible with a hint, and the build-time checks enforce them. The only workaround, an optional object whose checkbox replaces `enabled`, would change the schema. The config loads with no warnings; folder collections read only top-level files, so `_fixtures/` is not listed (`exclude` is not an option). *TODO after the login test:* sign-in works, a save commits to `cms-test`, whether YAML comments survive a save, Worker commit deployed. Rejected: Sveltia CMS Additions (the auth README's new recommendation; would reverse D3 for no gain yet), self-hosting the 524-file `dist/` (a dependency plus a copy step for one admin page), an unpinned `@^5` script URL.

### D27. Workers with static assets, not Pages (spike, issue #6)
2026-12-05 · accepted (deploy test pending). Cloudflare's Pages docs now say "For new static sites and full-stack applications, start with Cloudflare Workers", and Astro's deploy guide agrees. Workers Builds connects the org repo through the Cloudflare Workers & Pages GitHub App, builds a preview per non-production branch (`npx wrangler preview`, commented on the PR, `noindex` on `workers.dev` previews), and has deploy hooks for the daily rebuild. Free plan: 3,000 build minutes/month, 1 concurrent build, 20-minute timeout; static asset requests free and unlimited; 20,000 files, 25 MiB each; Worker code (the contact route) 100,000 requests/day and 10 ms CPU per request, to check in spike 6c. Terms (Self-Serve Subscription Agreement, 2025-09-12): no non-commercial restriction; free services may not collect card details. Config in the repo: `wrangler.jsonc` (static only, no `main`, so no adapter yet), `wrangler` 4.166.0 pinned as a devDependency (preview builds need ≥ 4.135.0; `compatibility_date` 2026-11-20, since this Wrangler's local runtime supports dates only up to 2026-11-26), `public/_headers` with `noindex` on the production `workers.dev` host and `/admin/*`. Setup in [DEPLOY-SETUP.md](DEPLOY-SETUP.md). Deployed: the Worker is `dscwebsite`, production at `https://dscwebsite.dev-dscbinus.workers.dev`. *TODO after the deploy test:* a PR preview comment seen, Node version in the build, seats on the free plan. Rejected: Pages (500 builds/month, fewer features, no longer where Cloudflare points new projects), deploying with `wrangler deploy` from GitHub Actions (needs an API token in CI).

### D28. Repo under a personal account for now; CMS GitHub App public
2026-12-05 · accepted. `devdscbinus` turned out to be a personal GitHub account, not an organization, so D8's "club GitHub org" doesn't hold yet. A private GitHub App on a personal account can be authorized only by that account, so the CMS App is **public**: collaborators with Write can sign in, and a sign-in still reaches only repos where the App is installed and the user has write access. Editors are repo collaborators. Moving to a real organization (teams, branch-protection bypass for a `content-editors` team, several owners) is an open question in ROADMAP; it means re-connecting Cloudflare and the GitHub App. Rejected for now: converting `devdscbinus` into an organization (hard to undo; the account can no longer sign in), keeping the App private (only one editor).

### D29. Contact route: @astrojs/cloudflare, fetch to Resend and Turnstile, Workers rate limit (spike, issue #7)
2026-12-05 · accepted (live send test pending). `@astrojs/cloudflare` 14.4.9 pinned (newest at least two weeks old; supports Astro ^7.4 and our Wrangler). Output stays `static`: only `src/pages/api/contact.ts` (`prerender = false`) runs as Worker code; pages and files remain free static assets and `_headers` still applies to them. Adapter options: `imageService: 'compile'` (sharp at build time, no Cloudflare Images binding), `prerenderEnvironment: 'node'` (`content.config.ts` reads the file system), `session: false` (no KV namespace). The build now writes `dist/client` (assets) and `dist/server` (Worker + generated `wrangler.json`, which `wrangler deploy` finds through `.wrangler/deploy/config.json`); CI's link check and Lighthouse point at `dist/client`. No Resend or Turnstile SDK: both are one `fetch`; validation uses `astro/zod`. Spam: honeypot (`website`, answers 200 without sending), zod limits, Turnstile siteverify, and the Workers Rate Limiting binding `CONTACT_RATE_LIMITER` (5 per 60 s per IP, approximate and per Cloudflare location). Order: 405/413 → 400 → honeypot → 422 → 429 → 503 (secrets missing) → 403 (Turnstile) → 502 (Resend) → 200. Nothing a visitor typed is logged. Checked locally under `wrangler dev` (all status codes, including 429 after five requests; Turnstile's always-fail test secret gives 403) and in Playwright against `astro preview`. Types for `cloudflare:workers` are a small hand-written `src/cloudflare-env.d.ts` instead of generated runtime types. *TODO after the live test:* Rate Limiting binding accepted on the free plan at deploy, one real email through Resend's sandbox sender to the account owner, Turnstile with real keys, CPU time per request under the free 10 ms. Rejected: the `resend` SDK and a separate zod (extra dependencies for one call each), KV-based rate limiting (storage and writes for a soft limit), Cloudflare Images (paid transforms; images are already optimized at build).

### D30. Shared shell and /research pilot (slice 7, issue #8)
2026-12-05 · accepted (stakeholder review pending). Answers two open questions: the `/research` network hero shows **only real Publications**; with none published it shows dust nodes and "No publications yet" (fictional `sample-` fixtures fill it in dev and CI only). **Dabby appears on inner pages**, per the mockup, but only after the hero (Browse) or at 70% (Read) so he never sits on hero buttons. The PUBLISH button renders only when `site.researchSubmitUrl` is set. Motion is plain TypeScript (one rAF loop in `src/scripts/motion.ts`), no animation library. Pure logic (citations, filters) is unit-tested with Node's built-in `node:test` on the `.ts` files directly (Node ≥ 22.18 strips types), so no test dependency. Keyword links use a fragment (`/research#keyword-nlp`, the id of that filter chip) so the offline link check can verify them. Author names are plain text until Profile pages exist (slice 12); the related project is not shown until `/projects` exists (slice 9). Rejected: placeholder papers in production (invented content), Vitest (a dependency for a handful of pure functions), a GSAP/Lenis-style library (D2), `?keyword=` query links (not checkable offline).

### D31. Home (Show level) from real content only (slice 8, issue #9)
2026-12-05 · accepted. Home runs on the shared `PageShell` (new `show` level) and adds its own loader, pinned scenes and Dabby's journey; motion stays plain TypeScript on the one rAF loop. `site.founded` (2022) is added to the `site` schema so the numbers section has a source; every other figure is derived from content, and a zero is left out rather than shown. The statement is `site.heroText` (real copy) instead of the mockup's sentence. Featured events are up to four upcoming then recent published events, recruitment excluded (it has its own block). Sections without content (featured events, alumni) are left out, which is the production state today: all real events and testimonials are still drafts. The loader plays once per tab session, so returning visitors and anyone arriving through the page wipe go straight in. Dabby flies only from 1280px, where the right edge has room beside the content; below that he keeps the inner-page corner. Lighthouse CI's mobile preset (simulated mid-range phone: 4× CPU slowdown, slow 4G) on the fixtures build: performance, accessibility and SEO 100 on `/` (LCP 0.9 s, TBT ≤ 10 ms); a check on a real phone and on the Cloudflare preview is still for the human reviewer. Rejected: the loader on every visit (slow repeat views), the mockup's statement copy and alumni companies list (not in the inventory; alumni come from published testimonials), flight at 1024px (he covered headings), the mockup's dust and aura canvas (a second full-screen canvas for decoration).

### D32. Projects list and case studies (slice 9, issue #10)
2026-12-06 · accepted. No real projects exist yet, so production shows the empty state and the "Share yours" block; `sample-` fixtures fill the page in dev and CI only (as D30). **Featured is the newest project with a `result`**, shown only when there are at least two projects; no `featured` field, so no schema change. The list is the mockup's card grid (3/2/1 columns) with Type (single, with counts) and Stack (several, OR) filters; stack tags compare lowercased. Covers **unclip with transforms only** (`data-reveal="photo"`: the frame clips, its child rises while the image counter-moves), not `clip-path`, to keep the motion rule. The case study is the Markdown body: its `##` headings are numbered 01–04 with a CSS counter and listed in the side panel; a script adds a scan line before each heading after the first. The detail page reuses `DetailLayout` (contents and links in the right panel, like Research) instead of the mockup's left table of contents. "Share a project" is a `mailto:` to `site.email` until `/contact` exists (slice 14). Team cards are plain text until Profiles exist (slice 12); Research entries now link their related project. Not built, because they need new fields: the mockup's Colab link, metrics cards, Event and Category facts, and related events and articles. Rejected: `clip-path` reveals (outside the transform/opacity/color/shadow rule), a `featured` flag (schema change for one card), a separate case-study field per section (four required Markdown fields are harder to edit in the CMS than one body).

### D33. Events list and the module template (slice 10, issue #11)
2026-12-06 · accepted. `/events` shows upcoming events in a sideways **scroll-snap strip** with prev/next buttons, not Home's pinned track (Browse pages get no long pins), and past events as `ListRow`s grouped by WIB year; production shows the empty state until real events are published. `/events/<slug>` is one template: hero (the `hero` module, or a default one), facts and a Register button in the sticky panel, the Markdown body, then each visible module through a **registry map** (`src/components/event-modules/index.ts`, typed with `satisfies Record<type, component>` so `astro check` fails on a missing component). Hidden modules never render. **Registration** opens and closes at build time and again in the browser (`src/scripts/events.ts`), so a deadline between daily rebuilds still closes the button; the running chip says "Registration closes in 3d 4h" or "Registration closed" in words, never by color alone. **Flagship themes** map `accent` to `--accent` and use it only for decoration (glows, hairlines, pattern, scan lines); text colors never change, which keeps `dabby-orange`/`dabby-amber` off text (DESIGN.md). **Showpieces** come from a registry (`src/components/showpieces/index.ts`); an unknown name fails the build. **Per-slug override:** `src/components/event-pages/<slug>.astro` replaces the template for that event. Event JSON-LD comes from filled fields only; OG image ogImage → cover (cropped to 1200×630 JPG with `getImage`) → `site.defaultOgImage`, and image tags appear only once `site` is set (absolute URLs). Rich text inside module fields uses a small escaped **Markdown subset** (`src/lib/markdown.ts`), since Astro renders Markdown only for entry bodies. The four `_template-*` presets are drafts with `TODO`s, validated by the schema, never built. The **daily rebuild** is `.github/workflows/daily-rebuild.yml` (00:05 WIB, `permissions: {}`), reading the hook URL from the `CF_DEPLOY_HOOK_URL` secret. Not built: the Sveltia `events` collection (slice 17), hero `video`/`interactive` sources (no field yet; they draw the gradient), icons in Highlights (no icon set). Rejected: embedded YouTube/Instagram/TikTok players and maps (third-party scripts), `@astrojs/markdown-remark` or `marked` for module rich text (a dependency), a contents list in the side panel (too tall to stay sticky with the facts), orange accents as text.

## Agent skills installed

| Skill | Source | Installed | Notes |
| --- | --- | --- | --- |
| add-integration, astro-best-practices, content-collection, create-component, docs-lookup, migrate | `incluud/astro-agent-skills` | 2026-12-05 | In `.agents/skills/`. Installer flagged `add-integration` as Snyk medium risk; review before use. |
