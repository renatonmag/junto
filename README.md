# Junto

pnpm monorepo.

- `apps/web`: web app (Nuxt)
- `packages/*`: shared code, when there is some

## Development

```bash
pnpm install
pnpm dev:web     # http://localhost:3000
pnpm build
pnpm typecheck
```

Nuxt needs Node 24.15 or newer on the 24.x line. pnpm downloads a matching
version into the project (`devEngines.runtime` in `package.json`), so scripts
run through pnpm work whatever Node is installed globally.
