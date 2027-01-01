interface AnalyticsEvents {
  signup_completed: undefined
  pod_created: undefined
  pod_join_requested: undefined
  // Only with an invite. Others ask first
  pod_joined: { invited: boolean }
  post_created: undefined
  comment_created: undefined
  invite_link_copied: { reusable: boolean }
  // With the phone's or the browser's own share menu
  invite_link_shared: undefined
  friend_request_sent: undefined
  tour_started: { automatic: boolean }
  tour_finished: undefined
  // Counted from 1
  tour_skipped: { step: number }
  checklist_finished: undefined
  checklist_hidden: { done: number }
}

/** `consent` is undefined when there are no analytics, as in development. */
export function useAnalytics() {
  // Undefined on the server, where the plugin doesn't run
  const { $analytics } = useNuxtApp()

  return {
    consent: computed(() => $analytics?.consent.value),
    answer: (accepted: boolean) => $analytics?.answer(accepted),
    track<E extends keyof AnalyticsEvents>(
      event: E,
      ...[properties]: AnalyticsEvents[E] extends undefined ? [] : [AnalyticsEvents[E]]
    ) {
      $analytics?.track?.(event, properties)
    }
  }
}
