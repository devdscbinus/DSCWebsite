# AGENTS.md

Website for the Data Science Club (DSC) BINUS University: a static, English-only site on its own domain (planned `dscbinus.com`), replacing the BINUS WordPress subpage, mainly for search visibility. Non-developers edit it through Sveltia CMS. Goal, audience and sitemap: [docs/PLAN.md](docs/PLAN.md).

Status: planning. The Astro project is not scaffolded yet; next steps are in [docs/ROADMAP.md](docs/ROADMAP.md).

## Stack

- Astro, static output, plain HTML/CSS/JS. A UI framework island (React/Svelte) only with approval.
- Content: Markdown/MDX + YAML in `src/content`, Astro content collections with zod schemas.
- Sveltia CMS (version pinned, pre-1.0) with the `sveltia-cms-auth` Worker for GitHub login. Use Sveltia's own docs for config, not community skills.
- Cloudflare Pages (or Workers static assets, per the setup spike), Cloudflare Web Analytics.
- Contact form: one Astro API route (`prerender = false`, `@astrojs/cloudflare`) → Resend, with Turnstile.
- Registration and recruitment: Google Forms and the official BINUS site, linked out.
- Images in the repo through Astro `<Image>` / `<Picture>`.

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Commands

Not defined until the scaffold slice. Once it exists, `package.json` scripts are the source of truth. Before opening a PR, run: `astro check`, build, lint, format check. Record the exact list here in the scaffold PR.

## Folder map

```
src/pages/                pages; src/pages/api/contact.ts (only on-demand route)
src/content/              collections + site settings
src/content.config.ts     zod schemas
src/components/           shared shell, event-modules/<Type>.astro, showpieces/
src/styles/tokens.css     design tokens (only source of colors, type, spacing, motion)
public/                   admin/ (Sveltia), og/, brand-kit/, fonts/
docs/                     project docs (see Pointers)
_design_refrence/         exported page mockups (*.dc.html); reference only, never shipped
.agents/skills/           installed agent skills
```

## Conventions

- English copy; short, editorial, no filler.
- Design: only tokens from [docs/DESIGN.md](docs/DESIGN.md) (Ocean neon, dark only, sharp corners). The design system wins over any skill's or library's taste. `_design_refrence/ds/dsc/tokens.json` is the outdated palette; follow DESIGN.md.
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
- Keep `noindex` on `/assets` and on any member page whose `indexable` is off.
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

## Pointers

- [docs/PLAN.md](docs/PLAN.md): goal, scope, sitemap, indexing, definition of done.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): build/deploy flow, contact route, env var names, SEO, guardrails.
- [docs/CONTENT-MODEL.md](docs/CONTENT-MODEL.md): every collection, the 27 event modules, member contacts, publications, assets, `site` settings, tiers, seed fixtures.
- [docs/CONTENT-INVENTORY.md](docs/CONTENT-INVENTORY.md): real copy, board, testimonials, events and old URLs for seeding and redirects.
- [docs/DESIGN.md](docs/DESIGN.md): tokens, type, layout, components, motion levels, page signatures, Dabby, accessibility.
- [docs/DECISIONS.md](docs/DECISIONS.md): decision log and installed agent skills.
- [docs/ROADMAP.md](docs/ROADMAP.md): ordered slices with acceptance criteria, open questions.
- [docs/HANDOVER.md](docs/HANDOVER.md): maintainer handover (public parts).
