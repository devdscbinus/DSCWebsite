# AGENTS.md

Website for the Data Science Club (DSC) BINUS University: a static, English-only site on its own domain (planned `dscbinus.com`), replacing the BINUS WordPress subpage, mainly for search visibility. Non-developers edit it through Sveltia CMS. Goal, audience and sitemap: [docs/PLAN.md](docs/PLAN.md).

Status: shared page shell, the `/research` pilot, Home (Show level), `/projects`, `/events`, `/articles`, `/about`, `/join`, `/contact`, `/assets`, `/about-site`, `/team`, `/people/<slug>`, SEO (sitemap, robots.txt, canonical, Open Graph, JSON-LD) and Cloudflare Web Analytics built; next steps are in [docs/ROADMAP.md](docs/ROADMAP.md).

## Stack

- Astro 7 (pinned in `package.json`), static output, plain HTML/CSS/JS. A UI framework island (React/Svelte) only with approval. Check docs.astro.build for current APIs; v7 uses the Rust compiler (unclosed tags and invalid nesting are errors).
- Content: Markdown/MDX + YAML in `src/content`, Astro content collections with zod schemas.
- Sveltia CMS (exact version pinned in `public/admin/index.html`) with the `sveltia-cms-auth` Worker for GitHub login. Use Sveltia's own docs for config, not community skills.
- Cloudflare Workers with static assets, built by Workers Builds (`wrangler.jsonc`), Cloudflare Web Analytics.
- Contact form: one Astro API route (`prerender = false`, `@astrojs/cloudflare`) → Resend, with Turnstile.
- Registration and recruitment: Google Forms and the official BINUS site, linked out.
- Images in the repo through Astro `<Image>` / `<Picture>`.

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Commands

`package.json` scripts are the source of truth. Node ≥ 22.23.4 (`.nvmrc`: 24). Install with `npm install`; pin new dependencies to exact versions (`--save-exact`).

Before opening a PR, run `npm run format:check`, `npm run lint`, `npm run check`, `npm run test:unit`, `npm run build` and `npm run test:e2e`; all must pass (`npm run format` fixes formatting). CI runs the same plus a link check, a gitleaks secret scan and Lighthouse CI (mobile: SEO and accessibility ≥ 95, performance ≥ 90). Each page slice adds its smoke tests to `tests/e2e/`; pure logic in `src/lib/` gets `node:test` unit tests in `tests/unit/` (Node strips the types, no test dependency).

## Folder map

```
src/pages/                pages; src/pages/api/contact.ts (only on-demand route)
src/content/              collections + site settings
src/content.config.ts     zod schemas
src/components/           shell/ (header, footer, hero, row, chips, cards, detail layout, Dabby), home/, research/, projects/, events/, articles/, team/ (PersonCard, LitName), event-modules/<Type>.astro (+ registry index.ts), event-pages/<slug>.astro (overrides), showpieces/ (+ registry)
src/layouts/BaseLayout.astro  <html>, head meta, fonts, skip link, header/footer slots
src/layouts/PageShell.astro   every page (level show/browse/read): header, footer, wipe, cursor, ambient, Dabby
src/scripts/motion.ts     the one rAF loop: reveals, floating header, progress, wipe, cursor, tilt, magnet
src/scripts/home.ts       Home scenes on that loop: loader, pins, count-up, section dots, Dabby's journey
src/lib/                  content queries, nav, research labels, citations, filters (pure logic is unit-tested)
src/styles/tokens.css     design tokens, generated from the design system (only source of colors, type, spacing, motion)
src/styles/global.css     base styles (gradient ground, focus, reduced motion)
src/assets/fonts/         self-hosted woff2, loaded by the Astro Fonts API (astro.config.mjs)
src/assets/brand/         logos and Dabby, copied from the design system; never redrawn
public/                   admin/ (Sveltia), og/, brand-kit/
tests/e2e/, tests/unit/   Playwright smoke tests; node:test unit tests
docs/                     project docs (see Pointers)
_design_refrence/         exported page mockups (*.dc.html); reference only, never shipped
.agents/skills/           installed agent skills
```

## Conventions

- English copy; short, editorial, no filler.
- Design: only tokens from [docs/DESIGN.md](docs/DESIGN.md) (Ocean neon, dark only, sharp corners). The design system wins over any skill's or library's taste. Use `var(--token)` from `src/styles/tokens.css`, never raw hex or px values for design decisions; type styles are `font: var(--body-md)` plus `letter-spacing: var(--body-md-tracking)`. `_design_refrence/ds/dsc/tokens.json` is the outdated palette.
- Accessibility: contrast ≥ 4.5:1, visible focus, 44px targets, required alt text, `prefers-reduced-motion` fallback for every animation, state never shown by color alone.
- Motion by page level (Show / Browse / Read) as in DESIGN.md; animate only transform, opacity, color, shadow.
- Slugs lowercase-hyphenated; reuse old-site slugs so old URLs redirect one to one.
- Every form URL and external setting lives in the CMS (`site` settings or entries), never in code.
- External links open with `rel="noopener noreferrer"`.

## Content rules

- Content lives in `src/content` and is validated by the schemas in [docs/CONTENT-MODEL.md](docs/CONTENT-MODEL.md).
- Seed from [docs/CONTENT-INVENTORY.md](docs/CONTENT-INVENTORY.md). Unknowns are `TODO` with `draft: true`.
- A schema change updates `docs/CONTENT-MODEL.md` and the seed in the same PR.
- Member names, photos and contacts are personal data (UU PDP): contacts off by default (Instagram only when a handle is given), `indexable` off by default.

## Hard rules

- Never commit secrets, `.env` files, tokens, account emails, or personal phone numbers and emails. The repo is public. Use `.env.example` with placeholders.
- Never push to `main` and never force push. Work on a branch and open a PR.
- Never invent names, dates, statistics, quotes or member contacts. Write `TODO`.
- Do not add dependencies, change the stack, or reverse an entry in `docs/DECISIONS.md` without asking.
- Do not change a content schema without updating `docs/CONTENT-MODEL.md` and the seed in the same PR.
- Keep `noindex` on `/assets` and on any Profile (`/people/<slug>`) whose `indexable` is off.
- No third-party scripts or trackers beyond Cloudflare Web Analytics. Fonts are self-hosted.
- Google Drive is never called at runtime. Drive links are plain outbound links only.
- Member contact modules stay off by default, except Instagram where the member has given a handle.
- Never automate or fill the BINUS registration form.
- Do not delete or rewrite sections of `docs/HANDOVER.md` without asking.

## Workflow

1. Read this file and the `docs/` files relevant to the task.
2. Propose a short plan and wait for approval.
3. One slice per branch and PR. Commit messages: imperative, short subject (`Add event Registration CTA module`).
4. Run the checks; update `docs/` in the same PR when behavior changes.
5. PR description lists assumptions, `TODO` items, and checks run.

A slice is done when checks pass, the Cloudflare preview looks right on mobile and desktop, and docs match the code (full definition in [docs/PLAN.md](docs/PLAN.md#definition-of-done-per-slice)).

## When to stop and ask

- Content is missing or ambiguous.
- A decision is not covered by `docs/DECISIONS.md`.
- A new dependency, a schema change, or a change to the stack.
- Anything touching secrets, environment variables, deployment, DNS or the domain.

## Agent skills

### Issue tracker

GitHub Issues on `devdscbinus/DSCWebsite` via the `gh` CLI; one issue per build slice. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` (created lazily) plus `docs/DECISIONS.md` as the decision log, no `docs/adr/`. See `docs/agents/domain.md`.

## Pointers

- [GLOSSARY.md](GLOSSARY.md): club and site vocabulary (Tier, Department, Profile, Recruitment, Publication…); use these terms in code, issues and copy.
- [docs/PLAN.md](docs/PLAN.md): goal, scope, sitemap, indexing, definition of done.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): build/deploy flow, contact route, env var names, SEO, guardrails.
- [docs/CONTENT-MODEL.md](docs/CONTENT-MODEL.md): every collection, the 27 event modules, member contacts, publications, assets, `site` settings, tiers, seed fixtures.
- [docs/CONTENT-INVENTORY.md](docs/CONTENT-INVENTORY.md): real copy, board, testimonials, events and old URLs for seeding and redirects.
- [docs/DESIGN.md](docs/DESIGN.md): tokens, type, layout, components, motion levels, page signatures, Dabby, accessibility.
- [docs/DECISIONS.md](docs/DECISIONS.md): decision log and installed agent skills.
- [docs/ROADMAP.md](docs/ROADMAP.md): ordered slices with acceptance criteria, open questions.
- [docs/REDIRECTS.md](docs/REDIRECTS.md): old-URL to new-URL map for the BINUS admins (301s).
- [docs/HANDOVER.md](docs/HANDOVER.md): maintainer handover (public parts).
- [docs/CMS-SETUP.md](docs/CMS-SETUP.md): CMS login setup (Worker, GitHub App) and the spike test.
- [docs/DEPLOY-SETUP.md](docs/DEPLOY-SETUP.md): Cloudflare Workers Builds setup, previews, deploy hook, rollback.
