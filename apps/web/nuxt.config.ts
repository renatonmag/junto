import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['nuxt-convex', '@nuxtjs/better-auth'],
  // The app is dark only: this class selects the .dark colours in tailwind.css
  app: { head: { htmlAttrs: { class: 'dark' } } },
  // Read here to be part of the build: the Worker doesn't have these variables. Without a key, there are no analytics and no banner
  runtimeConfig: {
    public: {
      posthog: {
        key: process.env.NUXT_PUBLIC_POSTHOG_KEY ?? '',
        host: process.env.NUXT_PUBLIC_POSTHOG_HOST ?? ''
      }
    }
  },
  auth: {
    // Better Auth runs in Convex (convex/auth.ts); Nuxt only runs its client
    clientOnly: true,
    redirects: { login: '/login', guest: '/pods/mine', authenticated: '/pods/mine', logout: '/login' }
  },
  // Pages with an auth guard: only the browser knows the session, and a redirect
  // while hydrating server-rendered HTML would break the page
  routeRules: {
    '/': { ssr: false },
    '/login': { ssr: false },
    '/signup': { ssr: false },
    '/change-password': { ssr: false },
    '/credits': { ssr: false },
    '/friends': { ssr: false },
    '/notifications': { ssr: false },
    '/privacy': { ssr: false },
    '/pods/**': { ssr: false },
    '/profile/**': { ssr: false }
  },
  css: ['~/assets/css/tailwind.css'],
  // shadcn-vue puts an index.ts next to each component; only scan .vue files
  components: [{ path: '~/components', extensions: ['vue'] }],
  nitro: {
    preset: 'cloudflare_module',
    cloudflare: {
      // Writes the Wrangler config into .output, where `wrangler deploy` finds it
      deployConfig: true,
      nodeCompat: true,
      wrangler: {
        name: 'junto-web',
        compatibility_date: '2026-12-24',
        compatibility_flags: ['nodejs_compat']
      }
    }
  },
  vite: {
    plugins: [tailwindcss()]
  }
})
