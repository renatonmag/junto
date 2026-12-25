# PostHog Analytics

**Date:** 2026-12-25

## Feature Request

Add PostHog to the web app and the landing page, so that we can see how people find Junto, sign up and use pods.

## Findings

- **Relevant code:**
  - `apps/web/nuxt.config.ts`: every page has `ssr: false`, so all the interesting events happen in the browser. There is no `app/plugins/` folder yet.
  - `apps/web/app/components/UserMenu.vue`: login state comes from `useUserSession()`, which has `user` and `ready`.
  - `apps/web/app/components/ProfileDialog.vue`: every new user confirms their profile here once, whether they used email or Google.
  - `apps/web/app/components/PodInviteLink.vue`: invite links are `/pods/<id>?invite=<code>`. The code grants access, so it must not reach PostHog.
  - `apps/landing/src/layouts/Layout.astro`: the only layout. The page links to the web app's `/signup`.
- **Existing patterns:**
  - Production URLs are written into `.github/workflows/deploy-web.yml` (web) and the `release` script (landing). A PostHog project key is public too, so it can go in the same places.
  - The landing page declares its variables in the `env.schema` of `astro.config.mjs`.
- **Integration points:** a client plugin, the components that call the key mutations, the landing layout, and both deployment configs.
- **Shared visitors:** both apps are under `junto-social.workers.dev`. `workers.dev` is a public suffix, so browsers allow a cookie shared by the two, and posthog-js looks for that domain by itself. A visitor should keep one identity from landing page to sign-up. The same holds for subdomains of a custom domain, but not for two unrelated domains.
- **PostHog's Nuxt module doesn't fit.** [The docs](https://posthog.com/docs/libraries/nuxt) recommend `@posthog/nuxt`, but version 3.1.0:
  - rejects functions in its config, including `before_send`, which we need to remove invite codes;
  - always adds a `posthog-node` client to the server, which this app has no use for. The docs also warn that a shared client can drop events on Cloudflare Workers.

## Recommended Approach

Use plain `posthog-js` in both apps, with one PostHog project and the same privacy settings, shared through `packages/analytics`.

**1. PostHog project.** Create one project for production. Prefer the EU region if most users are in Europe; it can't be switched casually later. Turn on "Enable cookieless tracking" in the project settings.

**2. Shared settings.** Use these in both apps:

| Option | Value | Why |
|---|---|---|
| `defaults` | `'2026-08-30'` | Current defaults; counts page views on client-side navigation |
| `cookieless_mode` | `'on_reject'` | Sends nothing until the visitor answers; people who decline are counted without cookies |
| `opt_out_capturing_persistence_type` | `'cookie'` | One answer covers both apps |
| `disable_session_recording` | `true` | Pods contain private conversations |
| `before_send` | Function | Replaces the value of `invite` in every URL property, including referrers and initial URLs |

**3. Web app.**

- Add `app/plugins/analytics.client.ts`. It starts PostHog only if a key is set, so development sends nothing by default.
- Put the key and host in `runtimeConfig.public`, and set `NUXT_PUBLIC_POSTHOG_KEY` and `NUXT_PUBLIC_POSTHOG_HOST` in the workflow's Build step.
- Once the session is `ready`, call `identify(user.id)`, and `reset()` when the user logs out. Don't send names or emails. Only identify people who accepted.
- Set `autocapture: false`. It records the text of clicked elements, which here can be posts and people's names.
- Send named events after each mutation succeeds:

| Event | Where |
|---|---|
| `signup_completed` | `ProfileDialog.vue`, only when the profile is new |
| `pod_created` | `PodDraftForm.vue` |
| `pod_joined`, with `invited: true/false` | `PodJoinButton.vue` |
| `post_created` | `PodWriteBar.vue` |
| `invite_link_copied` | `PodInviteLink.vue` |
| `friend_request_sent` | `FriendButton.vue` |

**4. Landing page.** Add `src/components/AnalyticsBanner.astro` with a normal bundled script that imports `posthog-js`, and include it in `Layout.astro`. PostHog's docs use a pasted inline snippet instead, but the package gives us types and a pinned version. Declare the key and host as optional variables in `astro.config.mjs` and set them in the `release` script. Autocapture can stay on, because the page has no private content.

**5. Consent.** Add a small banner with Accept and Decline to both apps, calling `opt_in_capturing()` and `opt_out_capturing()`. Add a short privacy page and link to it from the banner.

**Order:** landing page and web app setup with the banner first, then identification and the named events. Check in PostHog that one visitor going from the landing page to `pod_joined` appears as one person, and that no event contains an invite code.

**Later:** a [reverse proxy](https://posthog.com/docs/advanced/proxy/cloudflare) on a custom domain, so that ad blockers drop fewer events. Error tracking and feature flags can use the same client when needed.
