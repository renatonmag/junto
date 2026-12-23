# Junto

pnpm monorepo. Only the web app exists so far; an Astro landing page and a
React Native app are planned, and will also live under `apps/`.

## Tech stack

- **Workspace:** pnpm 10 workspaces (`apps/*`, `packages/*`)
- **Node:** 24.15+ on the 24.x line, downloaded into the project by pnpm (`devEngines.runtime`)
- **Web app (`apps/web`, `@junto/web`):**
  - Nuxt 4, Vue 3, TypeScript 6
  - Tailwind CSS 4 through `@tailwindcss/vite`. There is no `tailwind.config`; the theme is in `app/assets/css/tailwind.css`
  - shadcn-vue on Reka UI: Vega style, "mist" base colour, Lucide icons (`components.json`)
  - Fonts: Inter for text, Raleway for headings (`font-heading`)
  - Better Auth (email and password), stored in Supabase Postgres through `pg`

## Auth and database

- Server config: `apps/web/server/utils/auth.ts` (`auth` is auto-imported in `server/`). Client: `apps/web/app/lib/auth-client.ts`.
- Better Auth replaces Supabase Auth, so `auth.uid()` in RLS policies doesn't know our users. Check the session in server routes with `auth.api.getSession({ headers: event.headers })`.
- Auth tables live in the `better_auth` schema. Never move them to `public` or add that schema to Supabase's exposed schemas: it holds password hashes and session tokens.
- After changing the Better Auth config or plugins, run `auth:migrate`. It changes whichever database `DATABASE_URL` points to, so check that first.
- Env vars are listed in `apps/web/.env.example`.

## Commands

Run from the repo root. Use pnpm, not npm: npm fails here on the Node version check.

```bash
pnpm dev:web      # dev server on http://localhost:3000
pnpm build
pnpm typecheck
pnpm --filter @junto/web exec shadcn-vue add <component>
pnpm --filter @junto/web auth:migrate   # create or update the auth tables
```

## Dev server: port 3000 only

Never start the web app's dev server on any port other than 3000.

Before starting it, always check whether a server is already up:

```bash
ss -ltnp 'sport = :3000'
```

- **Junto's dev server is already running:** use it. Don't start a second one.
- **Something else is using the port:** stop and tell the user. Don't kill it or switch ports.
- **Nothing is listening:** run `pnpm dev:web`.

Nuxt can silently pick another port when 3000 is taken, so confirm that the
startup output says `http://localhost:3000`. If it doesn't, stop that server.
