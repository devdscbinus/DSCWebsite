# DSC BINUS Website

Website for the Data Science Club (DSC) at BINUS University. Static Astro site, edited through Sveltia CMS, hosted on Cloudflare.

## Quick start

Requires Node.js 22.23.4 or newer (`.nvmrc` pins 24).

```sh
npm install
npm run dev       # http://localhost:4321
npm run check     # astro check (types, .astro files)
npm run build     # static output in dist/
npm run preview   # serve dist/ locally
```

Before a PR (CI runs these too):

```sh
npm run format:check   # npm run format to fix
npm run lint
npm run check
npm run test:unit      # node:test, no extra dependency
npm run build
npm run test:e2e       # first time: npx playwright install chromium
```

Copy `.env.example` to `.env` only when working on the contact form. Install [gitleaks](https://github.com/gitleaks/gitleaks#installing) so the pre-commit hook can scan staged changes for secrets.

## Docs

- [AGENTS.md](AGENTS.md): rules for contributors and coding agents
- [docs/PLAN.md](docs/PLAN.md): goal, scope, sitemap
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the pieces fit
- [docs/CONTENT-MODEL.md](docs/CONTENT-MODEL.md): content collections
- [docs/DESIGN.md](docs/DESIGN.md): design tokens and motion rules
- [docs/DECISIONS.md](docs/DECISIONS.md): decision log
- [docs/ROADMAP.md](docs/ROADMAP.md): build order and open questions
- [docs/HANDOVER.md](docs/HANDOVER.md): handover for the next maintainer. Account details are in a restricted note in the club Drive, not in this repo.
