import { Stack } from 'expo-router'

// Puts the list under a pod that was opened from a link, so there is a way back
export const unstable_settings = { anchor: 'index' }

/** The screens of the Home tab. They are inside it, so the tab bar stays visible. */
export default function HomeLayout() {
  return <Stack screenOptions={{ headerShown: false }} />
}
