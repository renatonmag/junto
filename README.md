# Junto

pnpm monorepo.

- `apps/web`: web app (Nuxt)
- `packages/*`: shared code, when there is some

## Development

Copy `apps/web/.env.example` to `apps/web/.env` and fill it in, then:

```bash
pnpm install
pnpm --filter @junto/web auth:migrate   # create the auth tables
pnpm dev:web     # http://localhost:3000
pnpm build
pnpm typecheck
```

Nuxt needs Node 24.15 or newer on the 24.x line. pnpm downloads a matching
version into the project (`devEngines.runtime` in `package.json`), so scripts
run through pnpm work whatever Node is installed globally.
