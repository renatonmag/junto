// @ts-check
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, envField } from 'astro/config'

// https://astro.build/config
export default defineConfig({
  env: {
    schema: {
      // Where the web app is, for links to it
      PUBLIC_APP_URL: envField.string({ context: 'client', access: 'public', url: true, default: 'http://localhost:3000' }),
      // Without a key, there are no analytics and no banner
      PUBLIC_POSTHOG_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_POSTHOG_HOST: envField.string({ context: 'client', access: 'public', url: true, optional: true })
    }
  },
  vite: {
    plugins: [tailwindcss()]
  }
})
