# Architecture

## Overview

Static Astro site, content in Markdown/MDX + YAML in this repo, edited through Sveltia CMS, built and served by Cloudflare. No database, no server except one on-demand API route for the contact form.

```
Editor ──Sveltia CMS (/admin)──► GitHub commit on main ──► Cloudflare build ──► static site
           │ login via sveltia-cms-auth Worker (GitHub App)
Visitor ──/contact form──► src/pages/api/contact.ts (prerender=false) ──► Resend ──► club email
Visitor ──Register button──► Google Form / official BINUS registration (outbound link)
GitHub Actions cron (daily) ──► Cloudflare deploy hook ──► rebuild (date-based states)
```

## Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Astro, plain HTML/CSS/JS | Static output. A React/Svelte island only for one complex stateful widget, with approval. |
| Content | Markdown/MDX + YAML, Astro content collections with zod schemas | See [CONTENT-MODEL.md](CONTENT-MODEL.md). |
| CMS | Sveltia CMS 5.5.0, pinned exactly in `public/admin/index.html`; config in `public/admin/config.yml` | Semver since 5.0; read release notes before upgrading. Reads Decap-style config. Login via the `sveltia-cms-auth` Worker on Cloudflare ([CMS-SETUP.md](CMS-SETUP.md)). Editorial workflow is supported but not enabled (D26). No per-collection permissions: every editor is a repo collaborator with write access (the GitHub App is public, D28). |
| Styling | Plain CSS + custom properties in `src/styles/tokens.css` | See [DESIGN.md](DESIGN.md). |
| Images | In the repo, through Astro `<Image>` / `<Picture>` | Compress before commit (~300–500 KB per photo). No raw video. OG images are the exception (served as uploaded). |
| Hosting | Cloudflare Workers with static assets, built by Workers Builds (D27) | Config in `wrangler.jsonc` and `public/_headers`; setup in [DEPLOY-SETUP.md](DEPLOY-SETUP.md). Free plan: 3,000 build minutes/month, 1 concurrent build; static requests free and unlimited. |
| Repo | One public repo, `devdscbinus/DSCWebsite`, under a personal club account for now (D28) | Never commit secrets or personal contact data. |
| Forms | Google Forms (registration, recruitment, research submission) linked out; URLs stored in the CMS, never in code | |
| Contact | Astro API route via `@astrojs/cloudflare` + Resend | Free: 100 emails/day, 3,000/month. |
| Spam | Honeypot, Cloudflare Turnstile, zod validation with length limits, per-IP rate limit | |
| Analytics | Cloudflare Web Analytics only, manual beacon with the token from `site.analyticsToken` | No other third-party scripts. No beacon when the token is unset. If a CSP is ever added it needs `script-src https://static.cloudflareinsights.com` and `connect-src https://cloudflareinsights.com`. |
| Search | Pagefind | Later, once there are many articles. |

## Contact route

- `/contact` form posts to `src/pages/api/contact.ts` with `export const prerender = false`, as JSON or a normal form post. It is the only Worker code; everything else is static (D29).
- Fields: name, email, organization, enquiry type (General / Partnership / Sponsorship / Media / Speaker, list from `site.contactEnquiryTypes`), message, hidden honeypot.
- Email subject `[DSC Website] <type> from <organization or name>`, `Reply-To` = sender, plain text. Sent with one `fetch` to the Resend API (no SDK).
- Checks in order: method (405) and size (413), parse (400), honeypot `website` (200 without sending), zod validation with per-field messages (422), rate limit `CONTACT_RATE_LIMITER`, 5 per minute per IP (429), secrets present (503), Turnstile siteverify (403), Resend (502), success (200). Responses are JSON `{ ok, error?, fields?, message }`.
- Never log what a visitor typed.
- Success/error messages come from `site` settings.
- The form (`src/pages/contact.astro`) checks fields in the browser with the same limits (`src/lib/contact-form.ts`), loads Turnstile (explicit render) only when the form nears the screen or gets focus, posts `FormData`, and shows per-field errors from a 422. Fixture builds (dev, CI) use Cloudflare's always-pass test site key when `site.turnstileSiteKey` is unset.
- Before the domain exists, test with Resend's sandbox sender (delivers only to the account owner). For production, verify the domain in Resend (SPF/DKIM DNS records).
- Fallback if Resend fails: Nodemailer with a Gmail app password on the club account (needs 2FA; stores a Gmail credential in Cloudflare).

## Environment variables

Names only. Values live in Cloudflare env vars/secrets and the club password manager. `.env.example` holds placeholders.

| Name | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Send contact-form email |
| `CONTACT_TO` | Destination address (club official email) |
| `CONTACT_FROM` | Verified sender address |
| `TURNSTILE_SECRET` | Server-side Turnstile verification |
| (public) Turnstile site key | Client widget. Set in the CMS as `site.turnstileSiteKey`, not as an env var; until it is set, `/contact` shows the club email instead of the form |
| (public) Web Analytics token | Beacon in `BaseLayout.astro` on every page. Set in the CMS as `site.analyticsToken`, not as an env var; unset → no beacon |
| `SITE_URL` (Workers Builds *build* variable) | The site's public origin, read by `astro.config.mjs` as `site`: canonical URLs, absolute OG images, JSON-LD, robots.txt and the sitemap. The `workers.dev` URL until launch, then the club domain. Unset (local, CI) → `https://example.com` |
| `DSC_FIXTURES` | `1` loads the fictional edge-case fixtures (`src/content/*/_fixtures/`). Set in CI; never in the production build. `astro dev` loads them anyway |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ALLOWED_DOMAINS` (on the `sveltia-cms-auth` Worker, not this project) | CMS login, see [CMS-SETUP.md](CMS-SETUP.md) |
| `CF_DEPLOY_HOOK_URL` (GitHub Actions secret) | Daily rebuild via the Workers Builds deploy hook |

## Time-aware content

Event status (upcoming/past), Registration CTA closed state, `/join` open recruitment, and "may be out of date" asset labels are computed from dates **at build time**. A GitHub Actions cron (`.github/workflows/daily-rebuild.yml`, 00:05 WIB) calls the Cloudflare deploy hook daily. Countdowns, the "Registration closes" chip and the Registration CTA's closed state are also re-checked in the browser (`src/scripts/events.ts`), so a deadline that passes between rebuilds still closes the button. The Google Form's own close date is the real enforcement.

`site.joinRedirect` (off by default) makes `/join` redirect to `site.joinUrl` at build time.

## Flagship events

- `layout: flagship` enables the `theme` group (token-value presets, no free CSS).
- Showpieces: components registered in `src/components/showpieces/`, picked by the Interactive showpiece module.
- Full override: `src/pages/events/<slug>.astro` beats the dynamic `[slug]` route and still reads the same CMS entry.

## SEO

- `site` comes from `SITE_URL` (see Environment variables), so moving to the club domain is a build-variable change. All absolute URLs go through `absoluteUrl()` in `src/lib/seo.ts`, which adds the trailing slash the built pages use.
- `/sitemap.xml` is our own endpoint (`src/pages/sitemap.xml.ts`, D39), not `@astrojs/sitemap`: the static pages in `src/pages` minus `/assets`, plus every published event, article, project, publication and department, and Profiles only when `indexable`. No `lastmod`.
- `/robots.txt` (`src/pages/robots.txt.ts`) allows everything and names the sitemap. `noindex` pages stay crawlable so search engines see the tag; `/admin` and the `workers.dev` host send `X-Robots-Tag: noindex` (`public/_headers`).
- Every page (`BaseLayout`): canonical URL, unique `<title>` + meta description (an e2e test checks every sitemap page), Open Graph + Twitter tags (`OgMeta`) with absolute `og:image` URLs and width/height/alt. Detail pages pass `ogImage`: per-entry `ogImage` → cover (cropped to 1200×630 JPG, `src/lib/og.ts`) → site default; other pages use the site default. Articles, projects and publications are `og:type` `article`.
- JSON-LD: Organization on every page (from `site` settings: name, logo, email, founding year, socials), Event (events), ScholarlyArticle + Google Scholar `citation_*` meta (publications).
- Google Search Console on day one; submit the sitemap.
- Domain migration: ask BINUS student-activity admins for a 301 from `/datascienceclub/` (or at least a prominent link); map old URLs one to one; put the new domain in all social bios.

## Folder map (target)

```
src/pages/            routes; src/pages/api/contact.ts
src/content/          collections (events, articles, departments, people, testimonials, projects, publications, assets) + site settings
src/content.config.ts zod schemas (fixtures in src/content/<collection>/_fixtures/)
src/lib/content.ts    shared queries: drafts filter, site settings, event status, open recruitment, stale assets
src/components/       shared shell; event-modules/<Type>.astro; showpieces/
src/layouts/          BaseLayout.astro
src/styles/           tokens.css (generated from the design system), global.css
src/assets/           fonts/ (Astro Fonts API), brand/ (logos, Dabby)
public/               admin/ (Sveltia), og/, brand-kit/
docs/                 this folder
.github/              CI, CODEOWNERS, daily rebuild cron
```

## Guardrails

In place (`.github/workflows/ci.yml`, on every PR and push to `main`; actions pinned to commit SHAs):

| Job | Runs |
| --- | --- |
| Format, lint, check, build, links | `prettier --check`, ESLint (Astro + TypeScript + jsx-a11y-x strict accessibility rules), `astro check`, unit tests (`node --test tests/unit/`), `astro build`, lychee on `dist/` (internal links and fragments, offline) |
| Secret scan | gitleaks 8.30.1 binary (checksum verified) over the full git history |
| Smoke tests | Playwright against `astro preview`, desktop and mobile Chromium (`tests/e2e/`) |
| Lighthouse | `@lhci/cli`, 3 runs on the built site with mobile emulation, median must reach SEO ≥ 0.95, accessibility ≥ 0.95, performance ≥ 0.9; reports kept as a workflow artifact, not uploaded publicly |

Locally: `.githooks/pre-commit` runs gitleaks on staged changes when gitleaks is installed (`npm install` points `core.hooksPath` at `.githooks`). Dependabot is set to security updates only (`.github/dependabot.yml`); `CODEOWNERS` names the web lead on decisions, handover, content schemas and `.github/`.

Still to set in GitHub (issue #20): branch protection, required checks, code-owner review, secret scanning and push protection, Dependabot security updates. The repo is under a personal account, so team-based bypass needs an organization.

Planned overall: branch protection on `main` (PR + passing checks, no force push; content-editors team may bypass the PR rule only, since Sveltia commits to `main`), CI (`astro check`, build, lint, format, link check), Cloudflare preview per PR, Lighthouse CI, Playwright smoke tests (home, an event, a member page, contact validation, `noindex` on `/assets`), GitHub secret scanning + push protection + gitleaks pre-commit, `CODEOWNERS` (web lead on `docs/DECISIONS.md`, `docs/HANDOVER.md`, content schemas, `.github/`), Dependabot security updates.
