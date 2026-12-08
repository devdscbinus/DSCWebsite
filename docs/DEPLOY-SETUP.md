# Deploy setup

How the site gets built and served by Cloudflare Workers with static assets (Workers Builds). A person with access to the club's Cloudflare account and access to the `devdscbinus` GitHub account (a personal account, D28) does this once. Decision: [DECISIONS.md](DECISIONS.md) D7, D27.

```
push to main ──► Workers Builds: npm run build ──► npx wrangler deploy ──► production
push to a PR branch ──► npm run build ──► npx wrangler preview ──► preview URL, commented on the PR
GitHub Actions cron ──► deploy hook (POST) ──► rebuild main (date-based states)
```

Config lives in the repo: [`wrangler.jsonc`](../wrangler.jsonc) (Worker name, `dist/` as assets, 404 page) and [`public/_headers`](../public/_headers). The site is static, so no Worker code runs and every request is a free static-asset request.

## 1. Connect the repo

1. Sign in to the club's Cloudflare account.
2. Workers & Pages → **Create application** → **Import a repository** (GitHub).
3. When asked, install the **Cloudflare Workers & Pages** GitHub App on `devdscbinus`, **only** on the `DSCWebsite` repository. Each Cloudflare user who manages builds also authorizes it once with their own GitHub account.
4. Settings:

| Setting | Value |
| --- | --- |
| Worker name | `dscwebsite` (must match `name` in `wrangler.jsonc`, or the build fails) |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` |

5. Worker → Settings → Build → **Variables and secrets** (build variables, not runtime ones): add `SITE_URL` = `https://dscwebsite.<subdomain>.workers.dev` (no trailing slash). At launch, change it to the club domain and rebuild; nothing in the code changes. Check: the production page source has `<link rel="canonical" href="<SITE_URL>/">` and `/sitemap.xml` lists URLs on that host.
6. Deploy. Check the build log uses Node ≥ 22.23.4 (the repo's `.nvmrc` says 24). *TODO: record the Node version the build used; if it is too old, record the fix here.*

## 2. Preview per pull request

1. Worker → Settings → Build → **Branch control** → tick **Enable Preview Builds** (all non-production branches).
2. Non-production deploy command: keep the default `npx wrangler preview` (needs Wrangler ≥ 4.135.0; the repo pins 4.166.0).
3. Open a test PR. Cloudflare comments the preview URL on it: `<branch>-dscwebsite.<subdomain>.workers.dev`.
4. Check: the preview URL loads, and `curl -I <preview URL>` shows `X-Robots-Tag: noindex` (Cloudflare adds it to previews).

Previews are visible to anyone with the link. Don't put unpublished content in a PR that shouldn't be seen (drafts are excluded from the build anyway).

## 3. Production `workers.dev` URL stays out of search

`public/_headers` sends `X-Robots-Tag: noindex` on `https://dscwebsite.<subdomain>.workers.dev/*` and on `/admin/*`. The real domain is not affected. Check: `curl -I https://dscwebsite.<subdomain>.workers.dev/` shows the header.

## 4. Deploy hook for the daily rebuild

1. Worker → Settings → Builds → **Deploy Hooks** → create `daily-rebuild` on branch `main`.
2. The hook URL is a credential (anyone with it can trigger builds). Save it in the password manager entry *TODO: entry name* and as the GitHub Actions secret `CF_DEPLOY_HOOK_URL`. Never paste it in an issue, PR or chat.
3. `.github/workflows/daily-rebuild.yml` POSTs to it every day at 00:05 WIB (17:05 UTC). It fails with a clear error until the secret exists. Test it from the repo's **Actions** tab → *Daily rebuild* → **Run workflow**: a build starts on `main`.

## 5. Contact form secrets (D29)

The Worker now runs code for `/api/contact`, so it accepts runtime variables. Worker → Settings → **Runtime variables and secrets** (Production), all as **Secret**, then Deploy:

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | Resend API key (sending access only) |
| `CONTACT_TO` | Club inbox. With Resend's sandbox sender, only the Resend account's own address works |
| `CONTACT_FROM` | `onboarding@resend.dev` (sandbox) until the domain is verified in Resend |
| `TURNSTILE_SECRET` | Turnstile widget secret (Cloudflare → Turnstile → add the `workers.dev` host) |

The rate limiter is a binding in `wrangler.jsonc`; nothing to set. Locally, put the same names in `.dev.vars` (gitignored) and run `npm run build` then `npx wrangler dev`. Turnstile test secrets: `1x0000000000000000000000000000000AA` always passes, `2x0000000000000000000000000000000AA` always fails.

Live test: after deploy, `curl -X POST https://dscwebsite.dev-dscbinus.workers.dev/api/contact -H "Content-Type: application/json" -d "{}"` returns 422 with field messages. A real send needs the form's Turnstile token (slice 14) or, briefly, the always-pass test secret.

### Contact form live test

Status 2026-12-08: route live, secrets not set (a valid POST without a token returns 503). To finish the spike (D29), the owner of the Resend account:

1. Sets the Worker secrets `RESEND_API_KEY` and `TURNSTILE_SECRET` and the variables `CONTACT_TO` and `CONTACT_FROM` (`onboarding@resend.dev`) as in the table above. The sandbox sender delivers only to the Resend account owner, so `CONTACT_TO` must be that owner's address. Then deploys.
2. Sets `site.turnstileSiteKey` in the CMS (the key of the widget whose secret is `TURNSTILE_SECRET`) and waits for the rebuild.
3. Submits `/contact` once from the live site.
4. Checks: the email arrives with subject `[DSC Website] <type> from <organization or name>` and Reply-To set to the sender; the Worker's CPU time for that request in Cloudflare observability (Worker → Observability) is under 10 ms; a 6th rapid request from one IP within a minute returns 429.
5. Records the results in D29 and removes its TODOs.

## 6. Things to confirm and record in D27

- [x] The repo connects and `main` deploys. Production URL: https://dscwebsite.dev-dscbinus.workers.dev.
- [ ] A PR gets a preview URL comment, with `noindex`.
- [ ] Production `workers.dev` sends `noindex`; the 404 page works once one exists.
- [ ] The deploy hook triggers a build.
- [ ] How many people can manage the account on the free plan (Manage account → Members). *TODO*.
- [ ] Builds used so far this month (Workers Builds free: 3,000 build minutes, one build at a time, 20-minute timeout).

## Rollback

Worker → Deployments → pick an earlier deployment → **Rollback**. Or revert the commit on `main` with a PR; the next build redeploys.

## Troubleshooting

- *Build fails with a name mismatch:* the Worker name in the dashboard differs from `name` in `wrangler.jsonc`.
- *Build fails on content validation:* a CMS edit broke a schema rule; the log names the file and field. Fix the entry and push.
- *No preview comment on a PR:* preview builds are off, or the PR comes from a fork.
- *Site didn't rebuild overnight:* check the Actions run of the cron, then the deploy hook still exists.
