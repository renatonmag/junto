import { Stack } from 'expo-router'

// Puts the tab's own screen under one that was opened from a link, so there is a way back
export const unstable_settings = {
  anchor: 'index',
  messages: { anchor: 'messages/index' },
  notifications: { anchor: 'notifications' },
  swipe: { anchor: 'swipe' },
}

/**
 * The screens of the tabs. Each tab has its own copy of the screens in this folder,
 * so going back from a pod, a profile or a conversation returns to where it was
 * opened. They are inside the tab, so the tab bar stays visible. Link to them with
 * `useTabPath`, which stays in the current tab.
 */
export default function TabStackLayout() {
  return <Stack screenOptions={{ headerShown: false }} />
}
