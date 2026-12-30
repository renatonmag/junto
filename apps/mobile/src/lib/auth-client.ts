import { expoClient } from '@better-auth/expo/client'
import { convexClient } from '@convex-dev/better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import * as SecureStore from 'expo-secure-store'

const baseURL = process.env.EXPO_PUBLIC_CONVEX_SITE_URL
if (!baseURL) throw new Error('EXPO_PUBLIC_CONVEX_SITE_URL is missing. See apps/mobile/.env.example.')

// Better Auth runs in Convex (apps/web/convex/auth.ts). The app calls it directly,
// without the web app's proxy, and keeps the session in the device's secure storage
export const authClient = createAuthClient({
  baseURL,
  plugins: [
    // The scheme is the one in app.json. The server only trusts that one
    expoClient({ scheme: 'junto', storagePrefix: 'junto', storage: SecureStore }),
    convexClient(),
  ],
})
