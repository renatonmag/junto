# Junto

pnpm monorepo.

- `apps/web`: web app (Nuxt)
- `packages/*`: shared code, when there is some

## Development

```bash
pnpm install
pnpm --filter @junto/web dev:convex   # Convex backend, keep it running
pnpm dev:web     # http://localhost:3000, in a second terminal
pnpm build
pnpm typecheck
```

The first `dev:convex` asks you to log in and create a Convex project. Then set
these once on the deployment:

```bash
pnpm --filter @junto/web exec convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
pnpm --filter @junto/web exec convex env set SITE_URL http://localhost:3000
```

Nuxt needs Node 24.15 or newer on the 24.x line. pnpm downloads a matching
version into the project (`devEngines.runtime` in `package.json`), so scripts
run through pnpm work whatever Node is installed globally.
