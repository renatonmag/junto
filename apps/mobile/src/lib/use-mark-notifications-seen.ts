import { api } from '@junto/web/convex/_generated/api'
import { useMutation } from 'convex/react'
import { useIsFocused } from 'expo-router'
import { useEffect, useRef, useState } from 'react'

import { useAppActive } from '@/lib/use-app-active'
import { useUnseenCount } from '@/lib/use-unseen-count'

/**
 * Marks the user's notifications as seen, also those that arrive later, while the
 * screen is visible. Returns the time that the first ones were marked with, or
 * undefined until then. Leaving the screen, which stays mounted, starts over.
 */
export function useMarkNotificationsSeen() {
  const unseen = useUnseenCount()
  const markSeen = useMutation(api.notifications.markSeen)
  const focused = useIsFocused()
  const active = useAppActive()
  const [firstSeenAt, setFirstSeenAt] = useState<number>()
  // Tells apart the answers that arrive after the user left
  const visit = useRef(0)

  useEffect(() => {
    if (!focused) return
    return () => {
      visit.current++
      setFirstSeenAt(undefined)
    }
  }, [focused])

  useEffect(() => {
    if (!focused || !active || !unseen) return
    const currentVisit = visit.current
    markSeen({}).then((seenAt) => {
      if (visit.current === currentVisit) setFirstSeenAt(first => first ?? seenAt ?? undefined)
    }).catch(() => {
      // The next change tries again
    })
  }, [focused, active, unseen, markSeen])

  return firstSeenAt
}
