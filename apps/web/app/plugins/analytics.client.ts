import type { Consent } from '@junto/analytics'
import { startAnalytics } from '@junto/analytics'

export default defineNuxtPlugin(() => {
  // No autocapture: it would send the text of posts and people's names
  const analytics = startAnalytics({ ...useRuntimeConfig().public.posthog, autocapture: false })
  const consent = ref<Consent | undefined>(analytics?.getConsent())

  const { user, ready } = useUserSession()
  // The id only, never the name or email
  watch([ready, () => user.value?.id, consent], () => {
    if (ready.value) analytics?.setUser(user.value?.id ?? null)
  }, { immediate: true })

  return {
    provide: {
      analytics: {
        consent,
        track: analytics?.track,
        answer(accepted: boolean) {
          if (accepted) analytics?.accept()
          else analytics?.decline()
          consent.value = analytics?.getConsent()
        }
      }
    }
  }
})
