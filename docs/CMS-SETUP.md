# CMS login setup

How Sveltia CMS (`/admin`) signs editors in with GitHub. A person with access to the club's Cloudflare account and access to the `devdscbinus` GitHub account (a personal account that owns the repo, not an organization) does this once. Decision: [DECISIONS.md](DECISIONS.md) D3, D26, D28.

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

## 2. Create a GitHub App (owned by `devdscbinus`)

Sign in as **`devdscbinus`** and create it there (Settings → Developer settings → GitHub Apps → New), not under someone's own account, so it survives handovers.

| Setting | Value |
| --- | --- |
| Name | `DSC BINUS CMS` |
| Homepage URL | `https://github.com/devdscbinus/DSCWebsite` |
| Callback URL | `<Worker URL>/callback` |
| Webhook | Off |
| Repository permissions | Contents: Read and write · Metadata: Read-only · Pull requests: Read and write · everything else: No access (Workflows stays off) |
| Where can it be installed | Only on this account, then **Make public** (Advanced) once created |

**The App must be public.** `devdscbinus` is a personal account, so a private App can be authorized only by `devdscbinus` itself; any other editor gets a GitHub 404 page on `github.com/login/oauth/authorize`, even as a collaborator with Write. Public is safe here: a sign-in only reaches repos where the App is installed *and* the editor has write access, and the Worker only answers hosts in `ALLOWED_DOMAINS`. Add each editor as a repo collaborator with **Write** (Settings → Collaborators) and have them accept the invitation.

Then:

1. Generate a **client secret** and save it in the password manager entry *TODO: entry name*.
2. Install the App on `devdscbinus`, **only** on the `DSCWebsite` repository.

## 3. Set the Worker's variables

Cloudflare → Workers → `sveltia-cms-auth` → Settings → **Runtime variables and secrets** (the section at the top, Production), then **Deploy**. Not the *Variables and secrets* under Builds: those exist only during the build, and sign-in then fails with "OAuth app client ID or secret is not configured". Use the Secret type: this Worker is built from the `devdscbinus/sveltia-cms-auth` repo, and secrets survive its redeploys.

| Name | Value | Type |
| --- | --- | --- |
| `GITHUB_CLIENT_ID` | the App's Client ID | Secret |
| `GITHUB_CLIENT_SECRET` | the client secret | **Secret** |
| `ALLOWED_DOMAINS` | Hostnames that may use the Worker, comma-separated, no port: `dscwebsite.dev-dscbinus.workers.dev`, plus `localhost` for local tests; add `dscbinus.com` at launch | Secret or Text |

## 4. Point the CMS at the Worker

In `public/admin/config.yml`, `backend.base_url` is the Worker URL: `https://sveltia-cms-auth.dev-dscbinus.workers.dev`.

## 5. Login test

`backend.branch` is `main` (D38): **every save is a commit to `main` and deploys the site.** The spike (issue #5) used a throwaway `cms-test` branch; to test without touching `main`, set `branch: cms-test` on a local copy of `config.yml` only, push that branch from `main` first (`git push origin main:refs/heads/cms-test`), and delete it afterwards.

1. Open `https://dscwebsite.dev-dscbinus.workers.dev/admin/`, or locally `npm run dev` and `http://localhost:4321/admin/index.html` (the dev server doesn't serve `/admin/`). Use Chrome or Edge.
2. **Sign in with GitHub** and approve the App.
3. Check and note in D26:
   - Every collection lists only real entries, no `_fixtures/` samples; Events also lists the four `_template-*` presets.
   - Edit a draft (e.g. a person's contact toggle, or a `_template-*` field) and save. A commit appears on the configured branch.
   - Open the committed file: are the YAML comments (`# generation: TODO`) kept or dropped?
   - Edit Site settings and save: same comment check on `site.yaml`.
   - Duplicate a `_template-*` event: the start date is saved with `+07:00`.
   - `npm run check` passes after the saves.

## Troubleshooting

- *"OAuth app client ID or secret is not configured":* the variables are under Builds instead of Runtime variables and secrets, or a name is misspelled (section 3).
- *GitHub 404 page in the sign-in popup:* the App is still private (section 2), so only `devdscbinus` can authorize it.
- *"The repository doesn't have the … branch":* the branch in `backend.branch` doesn't exist on GitHub; create it from `main`.
- *"Not allowed" / blank popup:* the site's hostname is missing from `ALLOWED_DOMAINS`.
- *"There is nothing here yet" (Cloudflare) in the popup:* `backend.base_url` doesn't point at the deployed auth Worker.
- *Redirect mismatch:* the App's callback URL must be exactly `<Worker URL>/callback`.
- *Saves fail with 403/404:* the App isn't installed on `DSCWebsite`, or the editor isn't a collaborator with Write (or hasn't accepted the invitation).
- Editors are signed out after 8 hours; the refresh token lasts 6 months.
