# CMS login setup

How Sveltia CMS (`/admin`) signs editors in with GitHub. A person with access to the club's Cloudflare account and owner rights on the `devdscbinus` GitHub org does this once. Decision: [DECISIONS.md](DECISIONS.md) D3, D26.

```
Editor ── /admin (Sveltia) ── "Sign in with GitHub" ──► sveltia-cms-auth Worker (Cloudflare)
                                                           │ GitHub App (client ID + secret)
                                                           ▼
                                           GitHub user token ──► commits to the configured branch
```

The Worker URL and the client ID are not secret. The client secret is: it goes only into the Worker's settings and the club password manager, never into the repo or chat.

## 1. Deploy the Worker

1. Sign in to the club's Cloudflare account.
2. Open the [Deploy to Cloudflare button](https://deploy.workers.cloudflare.com/?url=https://github.com/sveltia/sveltia-cms-auth) from the [sveltia-cms-auth README](https://github.com/sveltia/sveltia-cms-auth), or clone that repo and run `npx wrangler deploy`.
3. Note the Worker URL: `https://sveltia-cms-auth.<subdomain>.workers.dev`.

The Worker has no release tags. Record the commit it was deployed from in D26.

## 2. Create a GitHub App (owned by the org)

Create it under the **`devdscbinus` org** (Org settings → Developer settings → GitHub Apps → New), not a personal account, so it survives handovers.

| Setting | Value |
| --- | --- |
| Name | `DSC BINUS CMS` |
| Homepage URL | `https://github.com/devdscbinus/DSCWebsite` |
| Callback URL | `<Worker URL>/callback` |
| Webhook | Off |
| Repository permissions | Contents: Read and write · Metadata: Read-only · Pull requests: Read and write · everything else: No access (Workflows stays off) |
| Where can it be installed | Only on this account |

Then:

1. Generate a **client secret** and save it in the password manager entry *TODO: entry name*.
2. Install the App on the org, **only** on the `DSCWebsite` repository.

## 3. Set the Worker's variables

Cloudflare → Workers → `sveltia-cms-auth` → Settings → Variables and secrets:

| Name | Value | Type |
| --- | --- | --- |
| `GITHUB_CLIENT_ID` | the App's Client ID | Text |
| `GITHUB_CLIENT_SECRET` | the client secret | **Secret** |
| `ALLOWED_DOMAINS` | Hostnames that may use the Worker, comma-separated, no port: `localhost` for the spike; later the `*.pages.dev` preview host and `dscbinus.com` | Text |

## 4. Point the CMS at the Worker

In `public/admin/config.yml`, set `backend.base_url` to the Worker URL (replace the `TODO`). Commit it.

## 5. Spike test (issue #5)

1. Create the test branch from `main` and push it: `git push origin main:refs/heads/cms-test`.
2. `npm run dev`, then open `http://localhost:4321/admin/index.html` (the dev server doesn't serve `/admin/`). Use Chrome or Edge.
3. **Sign in with GitHub** and approve the App.
4. Check and note in D26:
   - People and Departments list only real entries, no `_fixtures/` samples.
   - Edit a person: turn a contact toggle on, fill the handle, save. A commit appears on `cms-test`, not `main`.
   - Open the committed file: are the YAML comments (`# generation: TODO`) kept or dropped?
   - Edit Site settings and save: same comment check on `site.yaml`.
   - `npm run check` passes on `cms-test` after the saves.
5. Delete the `cms-test` branch when done.

## Troubleshooting

- *"Not allowed" / blank popup:* the site's hostname is missing from `ALLOWED_DOMAINS`.
- *Redirect mismatch:* the App's callback URL must be exactly `<Worker URL>/callback`.
- *Saves fail with 403/404:* the App isn't installed on `DSCWebsite`, or the editor has no write access to the repo.
- Editors are signed out after 8 hours; the refresh token lasts 6 months.
