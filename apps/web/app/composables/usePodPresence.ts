import { useEventListener, useIntervalFn } from '@vueuse/core'
import { api } from '#convex/api'
import { HEARTBEAT_INTERVAL } from '~~/convex/podRules'

/**
 * Counts this tab as online in the pod until the component unmounts or the tab
 * closes. Returns how many people are online, or undefined while loading. Only
 * for the pod's participants.
 */
export function usePodPresence(podId: string) {
  const { data: online } = useConvexQuery(api.podPresence.countOnline, { podId }, { auth: 'required' })
  const { mutate: heartbeat } = useConvexMutation(api.podPresence.heartbeat)
  const { mutate: disconnect } = useConvexMutation(api.podPresence.disconnect)
  const convexUrl = useRuntimeConfig().public.convex.url

  // Only tabs count, and the rest needs one
  if (import.meta.server) return online

  const sessionId = crypto.randomUUID()
  let sessionToken: string | undefined
  let pending: Promise<void> | undefined

  // One at a time, so they don't pile up while offline
  function sendHeartbeat() {
    pending ??= heartbeat({ podId, sessionId })
      .then((token) => { sessionToken = token })
      // The next one tries again
      .catch(() => {})
      .finally(() => { pending = undefined })
  }

  onMounted(sendHeartbeat)
  useIntervalFn(sendHeartbeat, HEARTBEAT_INTERVAL)
  // The browser may have suspended the tab, which stops the timer
  useEventListener(document, 'visibilitychange', () => {
    if (!document.hidden) sendHeartbeat()
  })

  onBeforeUnmount(async () => {
    // Otherwise one that is still running would put the tab back online
    await pending
    if (sessionToken) disconnect({ sessionToken }).catch(() => {})
  })

  // Closing the tab also closes the Convex connection. Only a beacon is still sent
  useEventListener(window, 'pagehide', () => {
    if (!sessionToken) return
    const body = JSON.stringify({ path: 'podPresence:disconnect', args: { sessionToken }, format: 'json' })
    navigator.sendBeacon(`${convexUrl}/api/mutation`, new Blob([body], { type: 'application/json' }))
  })

  return online
}
