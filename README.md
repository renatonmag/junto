# Junto

pnpm monorepo.

- `apps/web`: web app (Nuxt)
- `apps/landing`: landing page (Astro)
- `packages/*`: shared code, when there is some

## Development

```bash
pnpm install
pnpm --filter @junto/web dev:convex   # Convex backend, keep it running
pnpm dev:web     # http://localhost:3000, in a second terminal
pnpm dev:landing # landing page, http://localhost:4321
pnpm build
pnpm typecheck
```

The first `dev:convex` asks you to log in and create a Convex project. Then set
these once on the deployment:

```bash
pnpm --filter @junto/web exec convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
pnpm --filter @junto/web exec convex env set SITE_URL http://localhost:3000
```

### Dictionary

Tags get spelling notes and suggestions from a dictionary in Convex. Load it
once, after `dev:convex` has pushed the functions. Until then, tags work without
them. For production, see [below](#after-deploying-to-production).

```bash
pnpm --filter @junto/web load:dictionary
```

Its sources and their licences are in `apps/web/NOTICE.md`.

### Google sign-in

Create an OAuth client of type "Web application" in the
[Google Cloud console](https://console.cloud.google.com/apis/credentials) with
the redirect URI `http://localhost:3000/api/auth/callback/google`, then set its
credentials on the Convex deployment:

```bash
pnpm --filter @junto/web exec convex env set GOOGLE_CLIENT_ID
pnpm --filter @junto/web exec convex env set GOOGLE_CLIENT_SECRET
```

Each command asks for the value, which keeps it out of your shell history.
Without them, email and password still work and the Google button shows an error.

Nuxt needs Node 24.15 or newer on the 24.x line. pnpm downloads a matching
version into the project (`devEngines.runtime` in `package.json`), so scripts
run through pnpm work whatever Node is installed globally.

## Deploying the web app

Merging to `main` deploys it: `.github/workflows/deploy-web.yml` checks the
types, builds with the production URLs, pushes the Convex functions and uploads
the Worker to Cloudflare. If a step fails, the ones after it don't run.

It needs three repository secrets (Settings → Secrets and variables → Actions):

- `CONVEX_DEPLOY_KEY`: a production deploy key, from the production deployment's settings in the Convex dashboard
- `CLOUDFLARE_API_TOKEN`: a token made from Cloudflare's "Edit Cloudflare Workers" template
- `CLOUDFLARE_ACCOUNT_ID`: shown by `pnpm --filter @junto/web exec wrangler whoami`

The landing page isn't part of it: `pnpm --filter @junto/landing release`.

## After deploying to production

Run these once, after the functions are deployed. Running them again does no
harm.

Load the dictionary, which gives tags their spelling notes and suggestions:

```bash
pnpm --filter @junto/web load:dictionary --prod
```

Make pods created before search existed appear in it and on the Discover page:

```bash
pnpm --filter @junto/web exec convex run podSearch:fillSearchFields --prod
```
