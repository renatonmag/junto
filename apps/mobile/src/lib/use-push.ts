import { api } from '@junto/web/convex/_generated/api'
import type { Id } from '@junto/web/convex/_generated/dataModel'
import { useConvexAuth, useMutation } from 'convex/react'
import * as Notifications from 'expo-notifications'
import { useRouter } from 'expo-router'
import { useEffect } from 'react'

import { registerForPush } from '@/lib/push'

/** Registers the phone for push notifications, asking for permission the first time, and opens what the user taps. For the layout of logged-in users. */
export function usePush() {
  const router = useRouter()
  const { isAuthenticated } = useConvexAuth()
  const markSeen = useMutation(api.notifications.markSeen)
  // Also the one that started the app
  const response = Notifications.useLastNotificationResponse()

  useEffect(() => {
    if (isAuthenticated) registerForPush()
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated || !response) return
    // Otherwise it would open again the next time
    Notifications.clearLastNotificationResponse()
    // See pushMessage in the web app's convex/pushRules.ts
    const { conversationId, podId, notificationId } = response.notification.request.content.data ?? {}
    // With the tab's own screen under it, so there is a way back
    if (typeof conversationId === 'string') {
      router.push({ pathname: '/(tabs)/(messages)/messages/[conversationId]', params: { conversationId } }, { withAnchor: true })
    }
    else if (typeof podId === 'string') {
      router.push({ pathname: '/(tabs)/(notifications)/pods/[podId]', params: { podId } }, { withAnchor: true })
    }
    if (typeof notificationId === 'string') {
      // It may have been deleted since. It stays highlighted when this fails
      markSeen({ notificationId: notificationId as Id<'notifications'> }).catch(() => {})
    }
  }, [isAuthenticated, response, router, markSeen])
}
