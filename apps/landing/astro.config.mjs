// @ts-check
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, envField } from 'astro/config'

// https://astro.build/config
export default defineConfig({
  env: {
    schema: {
      // Where the web app is, for links to it
      PUBLIC_APP_URL: envField.string({ context: 'client', access: 'public', url: true, default: 'http://localhost:3000' })
    }
  },
  vite: {
    plugins: [tailwindcss()]
  }
})
