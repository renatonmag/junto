import { useDocumentVisibility } from '@vueuse/core'
import { api } from '#convex/api'

/**
 * Marks the user's notifications as seen, also those that arrive later, while the
 * tab is visible: all of them, or those of one pod except the ones about comments.
 * Returns the time that the first ones were marked with, or undefined until then.
 */
export function useMarkNotificationsSeen(podId?: string) {
  const { data: count } = useConvexQuery(api.notifications.countUnseen, { podId }, { auth: 'required' })
  const { mutate: markSeen } = useConvexMutation(api.notifications.markSeen)
  const visibility = useDocumentVisibility()
  const firstSeenAt = ref<number>()

  watch([count, visibility], async () => {
    if (!count.value || count.value === '0' || visibility.value !== 'visible') return
    try {
      const seenAt = await markSeen({ podId })
      firstSeenAt.value ??= seenAt ?? undefined
    } catch {
      // The next change tries again
    }
  }, { immediate: true })

  return firstSeenAt
}
