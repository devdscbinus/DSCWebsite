# Handover

For the next web developer. Public: nothing sensitive here. Account details (owner emails, 2FA methods, renewal dates, personal contacts) live in the **restricted handover note** in the club Drive folder `10_Website`, shared only with the board and the web team group. Secrets live only in the club password manager; docs name the entry, never the value.

Use roles, not personal names. Sections marked *TODO* are filled in as the site is built.

## 1. Purpose and status

- What: the Data Science Club BINUS website. See [PLAN.md](PLAN.md).
- Live URL: prototype at https://dscwebsite.dev-dscbinus.workers.dev (noindex); planned `dscbinus.com`.
- Maintainers: Web Team lead (current generation), see `/about-site`.
- Pinned versions: Node ≥ 22.23.4 (`.nvmrc`: 24), Astro 7.4.14, TypeScript 6.0.3, @astrojs/check 0.9.12, @astrojs/cloudflare 14.4.9, wrangler 4.166.0 (exact pins in `package.json`); Sveltia CMS 5.5.0 (exact pin in `public/admin/index.html`).
- Status: scaffolded; nothing deployed yet.

## 2. Quick start

Target: under 30 minutes. See [README.md](../README.md#quick-start): `npm install`, `npm run dev`, `npm run check`, `npm run build`. Copy `.env.example` to `.env` only for contact-form work. Install [gitleaks](https://github.com/gitleaks/gitleaks#installing) so the pre-commit hook can scan for secrets; without it the hook only warns (CI still scans). First Playwright run: `npx playwright install chromium`.

## 3. Accounts and ownership map

Restricted. Services: GitHub org, Cloudflare, domain registrar, DNS, Resend, Turnstile, club Google account and Google Group, Search Console, password manager. Details in the restricted note.

## 4. Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md).

## 5. Environment variables

See [ARCHITECTURE.md](ARCHITECTURE.md#environment-variables). Rotation steps: *TODO*.

## 6. Content guide

*TODO:* how to add an event (duplicate a `_template-*` preset), a profile, an article, an asset, a publication. Reference: [CONTENT-MODEL.md](CONTENT-MODEL.md) (modules, OG image spec). Compress photos to ~300–500 KB before upload; never upload raw video.

In the CMS (`/admin`, Chrome or Edge, sign in with GitHub). Every save is a commit to `main` and deploys the site in a few minutes; a save that breaks a rule fails the build and the live site stays as it was.

- **Event:** Events → open a `_template-…` preset (workshop, competition, seminar, flagship) → Duplicate → change the title (it becomes the address), fill in every TODO, delete the modules you don't need, then switch Draft off. Times are in WIB. Turn on Materials and Gallery after the event.
- **Article, project, publication:** New entry in that collection; pick the author or team from People. Publications only after review in the Sheet (D15).
- **Profile:** People → New person. Contacts and "Show in search engines" stay off unless the member agreed.
- **Asset:** Assets → New asset with a plain Drive/Canva/Figma link and a role as owner.
- Any image needs its alt text; a published entry must not contain `TODO`.

## 7. Deploy and rollback

Pushes to `main` deploy; every PR branch gets a preview URL; rollback and the deploy hook are in [DEPLOY-SETUP.md](DEPLOY-SETUP.md). *TODO:* the daily rebuild Action and how to check it ran (slice 10).

## 8. Domain, DNS and email

If the domain lapses the site and contact email stop. Registrar and renewal details: restricted note. The domain is not bought yet (#23); fill in the values below at launch (#24), copied from the Cloudflare and Resend dashboards, never guessed.

| Record | Type | Name | Purpose | Added by |
| --- | --- | --- | --- | --- |
| Site | *TODO* (created by Cloudflare) | `@` (and `www` if used) | Serves the site: Worker → Settings → Domains & Routes → **Add custom domain** | Cloudflare |
| Resend SPF | *TODO* (as Resend shows) | *TODO* | Lets Resend send as the domain | Copy from Resend → Domains |
| Resend DKIM | TXT | *TODO* | Signs contact-form email | Copy from Resend → Domains |
| DMARC | TXT | `_dmarc` | *TODO* (policy, optional at first) | Web team |
| Search Console | TXT | `@` | Domain property verification (§9) | Copy from Search Console |

Settings that change at launch, all outside the code:

- `SITE_URL` (Workers Builds build variable) → `https://<domain>`, then rebuild ([DEPLOY-SETUP.md](DEPLOY-SETUP.md#1-connect-the-repo)).
- `CONTACT_FROM` (Worker runtime secret) → an address on the verified domain instead of `onboarding@resend.dev`, once Resend shows the domain as verified.
- `ALLOWED_DOMAINS` on the `sveltia-cms-auth` Worker → add the domain ([CMS-SETUP.md](CMS-SETUP.md)).
- Turnstile → add the domain to the widget's hostnames.
- Web Analytics → add the domain as a site, put its token in the CMS, turn off automatic setup for it (§9).

## 9. SEO and analytics

How it is built: [ARCHITECTURE.md](ARCHITECTURE.md#seo). The sitemap is `/sitemap.xml` and updates on every build; `/robots.txt` points at it.

- **Search Console:** a *Domain* property for the club domain, owned by the club Google account, verified with the DNS TXT record in §8. Submit `https://<domain>/sitemap.xml` under Sitemaps. The `workers.dev` URL is `noindex` and gets no property.
- **Check indexing:** Search Console → URL Inspection for one page (Request indexing after a big change); Pages report for what is excluded and why. `/assets` and Profiles whose `indexable` is off are excluded on purpose (`noindex`). A quick look: search `site:<domain>`.
- **Is a page in the sitemap?** Open `/sitemap.xml`. A Profile appears only with "Show in search engines" on; drafts never appear.
- **Old-URL redirect map:** [REDIRECTS.md](REDIRECTS.md); sent to the BINUS student-activity admins with the 301 request (#24). Add a row when an event with an old URL is added (a unit test checks it).
- **Cloudflare Web Analytics, set up once:** in the club Cloudflare account open Web Analytics → Add a site → enter the club hostname → copy the `token` from the JavaScript snippet (only the token, not the script) → CMS → Site settings → `analyticsToken` → publish. Then turn off *automatic setup* for that hostname (or exclude it); a page may carry only one snippet, and without this visits are counted twice. Until the token is set, no beacon is sent.
- **Reading it:** Cloudflare dashboard → Web Analytics → the site. Filter *Host* to the production domain; previews and `workers.dev` send beacons too. Views by path, country, referrer, device, browser and Core Web Vitals. The lookback is the previous six months; raw data is kept 7 days, then aggregated (about a 10% sample) ([Cloudflare FAQ](https://developers.cloudflare.com/web-analytics/faq/)).
- **Not counted:** custom events and outbound link clicks, so clicks on the BINUS register button cannot be counted. Use `/join` page views (Path) as the stand-in for registrations. UTM query strings are not logged.
- **Privacy:** no cookies and no personal visitor data, so no consent banner (D9).

## 10. Design system

[DESIGN.md](DESIGN.md); tokens in `src/styles/tokens.css`; fonts Space Grotesk + JetBrains Mono (SIL OFL). Flagship themes swap token values.

## 11. Flagship events

Showpiece components in `src/components/showpieces/`; full override via `src/pages/events/<slug>.astro`. *TODO: worked example.*

## 12. Limits and known issues

- Cloudflare free plan: 3,000 build minutes/month, one build at a time; Worker code 100,000 requests/day.
- Resend free: 100 emails/day, 3,000/month.
- Sveltia is pinned exactly; no per-collection or per-field permissions, and no way to hide fields while a toggle is off. Editorial workflow is available but off (D26). CMS login setup: [CMS-SETUP.md](CMS-SETUP.md).
- Google Forms uploads (research submissions) count against the club account's 15 GB. Estimate 2–3 years before full (estimate, not measured). Check storage every handover; a full Drive can stop forms accepting responses.
- Removing a research PDF needs a git history purge for complete removal.
- Drive permission breaks can't be detected automatically; re-verify asset links by hand yearly.

## 13. Troubleshooting

*TODO:* CMS login fails, build fails on validation, contact form doesn't deliver, preview image doesn't update (platform cache: new filename + sharing debugger), site doesn't rebuild.

## 14. Decision log

[DECISIONS.md](DECISIONS.md).

## 15. Contacts

By role: BINUS student-activity website handler, BINUS student affairs. Personal details and past maintainers who agreed to be contacted: restricted note.

## 16. Yearly handover checklist

- [ ] Add the new devs to the GitHub org; keep at least two owners.
- [ ] Update password manager members; remove people who left.
- [ ] New dev completes the quick start and ships one change through a preview deploy.
- [ ] Rotate the Resend key, Turnstile secret and CMS login secret if anyone who left had them.
- [ ] Check Google Group members; re-verify every asset link as a regular member; update `lastChecked`.
- [ ] Check the club Drive storage figure.
- [ ] Check domain renewal date and registrar contact email.
- [ ] Update `webTeam` credits on `/about-site`.
- [ ] Walk new editors through adding an event and a profile.
- [ ] Shadow period of 2–4 weeks with the previous dev.
- [ ] Update the restricted note in `10_Website` and confirm the new dev can open it; confirm the folder is shared only with the board and web team group.

## Rules for the Head of Research

- Confirm co-author consent and the right to post before publishing. Follow publisher self-archiving policy; when unsure, link the DOI instead of uploading.
- Check for an abstract, references and originality (similarity checker if available). Turn verification on only after review.
- Compress PDFs, ≤ 10 MB.
- Takedown: set `draft` on and delete the PDF; ask the web team to purge it from git history for full removal.
- Only the Head of Research edits verification fields.

## WhatsApp

For the personal part only (access handover, Q&A during the shadow period). Send pointers to this file and the restricted note, not content.
