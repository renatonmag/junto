# Junto

Junto is a social network where like-minded people create and join groups,
called **pods**. A pod can be about any subject.

pnpm monorepo with the web app, an Astro landing page and a React Native app.

## Always streaming: never leak secrets

The user is always streaming, so assume everything in the chat window is public,
including commands, tool output and diffs.

- Never show secrets or other sensitive information in the chat: API keys, tokens, passwords, `.env` values, private URLs, or personal data such as emails and real users' records.
- Don't run commands that print them, such as `cat .env`, `printenv` or `convex env list`. Check that a variable exists without showing its value.
- Refer to secrets by name only. If a value has to be entered, ask the user to set it off stream, never to paste it in the chat.
- If something does leak, say so right away without repeating the value, and recommend rotating it.

## Tech stack

- **Workspace:** pnpm 10 workspaces (`apps/*`, `packages/*`)
- **Node:** 24.15+ on the 24.x line, downloaded into the project by pnpm (`devEngines.runtime`)
- **Web app (`apps/web`, `@junto/web`):**
  - Nuxt 4, Vue 3, TypeScript 6
  - Tailwind CSS 4 through `@tailwindcss/vite`. There is no `tailwind.config`; the theme is in `app/assets/css/tailwind.css`
  - shadcn-vue on Reka UI: Vega style, "mist" base colour, Lucide icons (`components.json`)
  - Font: Bricolage Grotesque, for text and headings (`font-heading`)
  - Convex through `nuxt-convex`, for the database and backend functions (`convex/`)
  - Better Auth (email and password, Google), running inside Convex as the `@convex-dev/better-auth` component
- **Landing page (`apps/landing`, `@junto/landing`):**
  - Astro 7, static output, TypeScript 6
  - Tailwind CSS 4 through `@tailwindcss/vite`. The theme in `src/styles/global.css` copies the web app's dark colours and fonts; keep them in sync
- **Mobile app (`apps/mobile`, `@junto/mobile`):**
  - Expo SDK 58, React Native, Expo Router, TypeScript 6. iOS and Android only
  - Tailwind CSS 4 through Uniwind (not NativeWind). The theme in `src/global.css` copies the web app's dark colours and fonts, and `src/constants/theme.ts` has the same colours as hex; keep them in sync
  - React Native Reusables (shadcn for React Native, `components.json`) in `src/components/ui`, with Lucide icons through `ui/icon`
  - `font-medium`, `font-semibold` and `font-bold` set the font family, not the weight. Merge classes with `cn`, and use `Text` from `ui/text`, which sets the font
  - Uses the web app's Convex backend: import `api` from `@junto/web/convex/_generated/api`
  - Better Auth client in `src/lib/auth-client.ts`. It calls Convex's site URL directly, without Nuxt's proxy
  - Native Google sign-in in `src/lib/google.ts`, so the app needs a development build and doesn't run in Expo Go

## Convex and auth

- Follow https://nuxt-convex.onmax.me (raw markdown for any page: `/raw/<path>.md`).
- Server auth config: `apps/web/convex/auth.ts`. Client: `apps/web/app/auth.config.ts`. Nuxt only proxies `/api/auth/**` to Convex.
- `apps/web/server/auth.config.ts` is unused, but `@nuxtjs/better-auth` recreates it if deleted. Don't configure auth there.
- In pages, use `useSignIn`, `useSignUp`, `useSignOut` and `useConvexQuery`, and import `api` from `#convex/api`.
- In Convex functions, take the user from `ctx.auth.getUserIdentity()`, never from an argument. Public functions can be called by anyone, so check auth in each one.
- `BETTER_AUTH_SECRET`, `SITE_URL`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set on the Convex deployment (`convex env set`), not in Nuxt's `.env`.
- The base URL of Better Auth depends on the request: `SITE_URL` for the web app, Convex's site URL for the mobile app.
- React is pinned to one version in `pnpm-workspace.yaml`, for the mobile app. Change it when upgrading Expo.
- `convex/_generated` is committed. `dev:convex` regenerates it; don't edit it by hand.

## Commands

Run from the repo root. Use pnpm, not npm: npm fails here on the Node version check.

```bash
pnpm dev:web      # dev server on http://localhost:3000
pnpm dev:landing  # landing page on http://localhost:4321
pnpm dev:mobile   # Expo dev server (Metro) on http://localhost:8081, for the installed app
pnpm --filter @junto/mobile android   # build and install the Android app; only after native changes
pnpm build
pnpm typecheck
pnpm --filter @junto/web exec shadcn-vue add <component>
pnpm -C apps/mobile dlx @react-native-reusables/cli@latest add <component>   # copies it to src/components/ui
pnpm --filter @junto/mobile exec expo install <package>   # not pnpm add: picks the version for the SDK
pnpm --filter @junto/web dev:convex   # push functions and regenerate types; run next to dev:web
```

## Web app dev server: port 3000 only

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
