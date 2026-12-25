import type { CaptureResult } from 'posthog-js'
import posthog from 'posthog-js'
import { redact } from './redact'

/** What the visitor answered in the banner. 'pending' until they do. */
export type Consent = 'granted' | 'denied' | 'pending'

export interface AnalyticsOptions {
  /** The PostHog project's public key. Without one, there are no analytics */
  key?: string
  host?: string
  /** Records clicks, with the text of what was clicked. Only for pages without private content */
  autocapture: boolean
}

function removePrivateData(event: CaptureResult | null) {
  if (!event) return null
  event.properties = redact(event.properties)
  if (event.$set) event.$set = redact(event.$set)
  if (event.$set_once) event.$set_once = redact(event.$set_once)
  return event
}

/**
 * Starts PostHog in the browser. Nothing is sent until the visitor answers the
 * banner; those who decline are counted without cookies. The answer is in a
 * cookie, so it holds for both apps when they share a parent domain.
 */
export function startAnalytics({ key, host, autocapture }: AnalyticsOptions) {
  if (!key || !host) return undefined

  posthog.init(key, {
    api_host: host,
    defaults: '2026-08-30',
    // Also has to be on in the PostHog project's settings
    cookieless_mode: 'on_reject',
    opt_out_capturing_persistence_type: 'cookie',
    before_send: removePrivateData,
    autocapture,
    // Off here, so that a switch in PostHog's settings can't start recording private content
    disable_session_recording: true,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    // Unused, and their requests don't go through before_send
    advanced_disable_feature_flags: true,
    disable_surveys: true
  })

  const getConsent = (): Consent => posthog.get_explicit_consent_status()

  return {
    getConsent,
    accept: () => posthog.opt_in_capturing(),
    decline: () => posthog.opt_out_capturing(),
    track: (event: string, properties?: Record<string, unknown>) => {
      posthog.capture(event, properties)
    },
    /** Links events to a logged-in user, or to nobody after logging out. Only for those who accepted. */
    setUser: (userId: string | null) => {
      if (getConsent() !== 'granted') return
      const current: string | undefined = posthog.get_property('$user_id')
      if (current && current !== userId) {
        posthog.reset()
        // reset() also forgets the answer, which would bring the banner back after logging out
        posthog.opt_in_capturing({ captureEventName: false })
      }
      if (userId && current !== userId) posthog.identify(userId)
    }
  }
}

export type Analytics = NonNullable<ReturnType<typeof startAnalytics>>
