# Junto

pnpm monorepo.

- `apps/web`: web app (Nuxt)
- `apps/landing`: landing page (Astro)
- `apps/mobile`: iOS and Android app (Expo)
- `packages/analytics`: PostHog setup and privacy rules, used by both

## Development

```bash
pnpm install
pnpm --filter @junto/web dev:convex   # Convex backend, keep it running
pnpm dev:web     # http://localhost:3000, in a second terminal
pnpm dev:landing # landing page, http://localhost:4321
pnpm dev:mobile  # mobile app, after installing it on a phone (see below)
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

### Mobile app

Copy `apps/mobile/.env.example` to `apps/mobile/.env.local` and fill it in.
Restart `pnpm dev:mobile` after changing it.

The app has native code that Expo Go doesn't include, so it needs its own
development build. With an Android phone connected by USB, or an emulator, and the
Android SDK in `ANDROID_HOME`, this builds, installs and opens it:

```bash
pnpm --filter @junto/mobile android
```

Do it again only after adding a native library or changing `app.json`. For
anything else, `pnpm dev:mobile` is enough.

To see the phone's screen on the computer, unpack a recent
[scrcpy release](https://github.com/Genymobile/scrcpy/releases) in your home
folder and run it. Ubuntu's package (1.25) is too old for Android 15.

```bash
~/scrcpy-linux-x86_64-v5.2/scrcpy
```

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

The mobile app uses Google's native sign-in. It needs that web client's ID in
`apps/mobile/.env.local`, and a second client in the same Google project, of type
"Android", with the package name `com.juntosocial.app` and the SHA-1 of the key
that signs the app. Nothing has to be copied from the second one. For development
builds the SHA-1 is:

```
5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
```

The Play Store signs with another key, which needs one more Android client. The
iPhone app isn't set up yet: it needs a client of type "iOS", its ID as
`iosClientId` in `apps/mobile/src/lib/google.ts`, and the plugin of
`react-native-nitro-google-signin` with its `iosUrlScheme` in `app.json`.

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

## Deploying the landing page

Merging to `main` deploys it too: `.github/workflows/deploy-landing.yml` checks
the types, then builds and uploads it with the `release` script. It uses the same
two Cloudflare secrets as the web app.

To deploy it by hand: `pnpm --filter @junto/landing release`.

## Analytics

Both apps send events to the same PostHog project, if the visitor accepts in the
banner. People who decline are counted without cookies, which also needs
"Enable cookieless tracking" in the project's settings.

Development has no key, so it sends nothing and shows no banner. To try it, set
these when starting a server: `NUXT_PUBLIC_POSTHOG_KEY` and
`NUXT_PUBLIC_POSTHOG_HOST` for the web app, `PUBLIC_POSTHOG_KEY` and
`PUBLIC_POSTHOG_HOST` for the landing page. The production values are in
`deploy-web.yml` and in the landing page's `release` script.

`packages/analytics` removes invite codes, handles and page titles from every
event. Keep autocapture off in the web app: it would send the text of posts.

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
