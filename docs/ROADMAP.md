# Roadmap

Prototype on a free `*.workers.dev` URL first; buy the domain and ask BINUS for the redirect after the board has seen it. One slice = one branch = one PR, reviewed on its Cloudflare preview. Slices are also tracked as GitHub issues.

## Setup

| # | Slice | Who | Done when |
| --- | --- | --- | --- |
| 1 | Repo home | Human | Public repo in the club org; branch protection, secret scanning, push protection on |
| 2 | Context docs + `AGENTS.md` / `CLAUDE.md` | Human + agent | `docs/` and `AGENTS.md` committed; agent can restate the hard rules |
| 3 | Scaffold (done 2026-12-05) | Agent | Astro project, folder map, `tokens.css` from the Ocean neon design system, self-hosted fonts, base layout, `.gitignore`, `.env.example`, scripts, `README.md` linking to `docs/`; build passes |
| 4 | Guardrails (done 2026-12-05, #3) | Agent | CI (`astro check`, build, lint, format, link check), `CODEOWNERS`, Lighthouse CI, Playwright smoke tests, gitleaks, Dependabot; merged before feature work |
| 5 | Content collections + seed (#4) | Agent | zod schemas match [CONTENT-MODEL.md](CONTENT-MODEL.md); seed from [CONTENT-INVENTORY.md](CONTENT-INVENTORY.md) incl. edge-case fixtures; build passes |
| 6 | Spikes (throwaway branches) | Agent + human | (a) Sveltia admin + `sveltia-cms-auth` Worker commits to a test branch; (b) org repo deploys on Cloudflare, Pages vs Workers static assets chosen; (c) contact route with Resend sandbox + Turnstile. Each result recorded in [DECISIONS.md](DECISIONS.md) |

## Page slices (rollout order)

| # | Slice | Done when |
| --- | --- | --- |
| 7 | Shared shell + `/research`, `/research/<slug>` (pilot; built, #8, awaiting stakeholder review) | Header, footer, page hero, list row, chips, glass card, detail layout built once; pilot reviewed with the stakeholder before anything else |
| 8 | Home (Show level) (built, #9) | Hero, pinned scenes, Dabby, loader; reduced motion works; Lighthouse checked on a mid-range phone |
| 9 | `/projects`, `/projects/<slug>` (built, #10) | Case-study detail |
| 10 | Events list + event template (all 27 modules) (built, #11) | Presets work; deadline closes CTA; daily rebuild cron in place |
| 11 | Articles (built, #12) | Reading progress bar |
| 12 | Team, department pages, member profiles (built, #13) | Contact toggles + `noindex` behavior; committee and publication lists on profiles |
| 13 | About, Join (built, #14) | Tiers, open recruitment block, BINUS button, `joinRedirect` |
| 14 | Contact, Assets, About this site (built, #15) | Contact route live; `/assets` `noindex` and excluded from sitemap |
| 14b | CMS collections (built, #40) | All nine collections editable in Sveltia, saves commit to `main`; config checked against the schemas by a unit test |
| 15 | SEO (built, #16) | Sitemap, canonical, OG tags, Organization/Event/ScholarlyArticle JSON-LD |
| 16 | Analytics (built, #17) | Cloudflare Web Analytics |
| 17 | CMS editor trial | A non-developer duplicates a preset and publishes an event end to end |
| 18 | Migrate remaining content | Old slugs kept; redirect map written |

## Launch (human)

Buy the domain, connect to Cloudflare, verify in Resend, Search Console + sitemap, request the 301/link from BINUS admins, update social bios, finalize [HANDOVER.md](HANDOVER.md), create the restricted note in `10_Website`.

## Open questions

- [ ] Interactive serverless showpieces (in-browser ML via TF.js/ONNX, Pyodide cell, D3/Observable chart of club stats, scroll story, WebGL hero).
- [ ] Fill in the asset links (owned by the club account, shared with the club Google Group).
- [ ] Domain availability; BINUS permission for logo/name and "binus" in the domain; student-affairs approval?
- [ ] Can student-activity admins add a 301 or a link?
- [ ] Create Resend account with the club account; verify domain later.
- [ ] Member consent for WhatsApp/LINE; which roles show contacts by default.
- [ ] First CMS editors and their GitHub accounts (incl. Head of Research + deputy).
- [ ] Alumni testimonial consent for reuse.
- [ ] Confirm how many people can manage the Cloudflare account (repo deploys; terms and build limits read: D27).
- [ ] Move the repo from the `devdscbinus` personal account to a GitHub organization before launch (D8, D28)? Needs Cloudflare and the CMS GitHub App re-connected.
- [ ] Club Google Group + Drive folders; confirm a regular member can open them.
- [ ] Shared password manager; 2FA and club-owned recovery on the club account.
- [ ] Confirm department list (DPI?), logos, department grouping, generation/period of the board.
- [ ] Confirm event types (DSCO, DSC Cascade, Expo, Outing). All event types were guessed from titles; the old site has no type. Organizers to confirm in particular: DSC Cascade (guessed `seminar`, was TBC), the DSCO and Satria Data participation posts and Rumpun Day of Penalaran 2026 (`competition`), the Expo events (`expo`), the three Outventure events (`outing`), the three Welcoming Parties and Waktu DSC Berbuka (`social`), the three PKM-related events (`pkm`), and DSC x Hactiv8 (`workshop`). Also confirm what DSC's role was at Rumpun Day of Penalaran 2026 (organizer or participant) and the real date of the DSCO 2026 and Satria Data 2026 participations (the old posts only give a post date).
- [x] Dabby on all inner pages, or only Home and Join? On inner pages, after the hero (D30).
- [x] Placeholder papers in the Research network hero until real ones exist? No: empty state; fixtures only in dev/CI (D30).
- [ ] Delete the Home option B mockup or keep as reference?
- [ ] Research page name ("Research" vs "Publications" vs "Journal"); expected submissions per year; non-member co-authors/submissions allowed; definition of "official" and who may verify.
- [x] Recheck Sveltia: editorial workflow is supported since 5.x; hiding fields while a toggle is off is not (D26).
- [ ] Turn on Sveltia's editorial workflow (edits as PRs with Cloudflare previews) instead of committing to `main`? Editors would then need no branch-protection bypass. D15 still holds (the repo is public). Until then saves commit to `main` (D38).
- [ ] Footer layout and disabled button state (design system gaps). The footer follows the Research mockup for now.
- [ ] Pick a line icon set.
