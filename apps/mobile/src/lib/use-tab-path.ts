import { useSegments } from 'expo-router'

/**
 * The start of the links to the screens that every tab has, such as a profile. A
 * link without it would open them in the Home tab, and going back would end there.
 */
export function useTabPath() {
  const segments: string[] = useSegments()
  switch (segments[1]) {
    case '(messages)': return '/(tabs)/(messages)'
    case '(notifications)': return '/(tabs)/(notifications)'
    case '(swipe)': return '/(tabs)/(swipe)'
    default: return '/(tabs)/(home)'
  }
}
