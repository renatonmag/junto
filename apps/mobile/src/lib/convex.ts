import { ConvexReactClient } from 'convex/react'

const url = process.env.EXPO_PUBLIC_CONVEX_URL
if (!url) throw new Error('EXPO_PUBLIC_CONVEX_URL is missing. See apps/mobile/.env.example.')

export const convex = new ConvexReactClient(url, {
  // Queries wait for the session's token
  expectAuth: true,
  // Only works in browsers
  unsavedChangesWarning: false,
})
