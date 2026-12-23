import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['nuxt-convex', '@nuxtjs/better-auth'],
  auth: {
    // Better Auth runs in Convex (convex/auth.ts); Nuxt only runs its client
    clientOnly: true
  },
  css: ['~/assets/css/tailwind.css'],
  // shadcn-vue puts an index.ts next to each component; only scan .vue files
  components: [{ path: '~/components', extensions: ['vue'] }],
  vite: {
    plugins: [tailwindcss()]
  }
})
