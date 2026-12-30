import type { DriveStep } from 'driver.js'
import { api } from '#convex/api'

// Only used in the browser. There is one tour at a time, whichever component starts it
let running = false

/** The element with this `data-tour` that is on screen. Some are twice in the page, for large and small screens. */
function findTarget(name: string) {
  return [...document.querySelectorAll(`[data-tour="${name}"]`)].find(element => element.getClientRects().length > 0)
}

function step(target: string, title: string, description: string): DriveStep[] {
  const element = findTarget(target)
  // Next to the sidebar, or above the bar that small screens have instead
  const side = window.matchMedia('(min-width: 48rem)').matches ? 'right' : 'top'
  return element ? [{ element, popover: { title, description, side } }] : []
}

/** The steps for what is on screen: small screens have a menu button instead of most links. */
function getSteps(): DriveStep[] {
  const checklist = step('checklist', 'Your first steps', 'These tick themselves off as you go. To see this tour again, choose "Show me around" in your account menu.')
  return [
    { popover: { title: 'Welcome to Juntô', description: 'People meet here in groups called pods. A pod can be about anything. Here is a quick look around.' } },
    ...step('discover', 'Find a pod', 'Search for a topic you like, and ask to join.'),
    ...step('create-pod', 'Or start your own', 'Pick a subject, and invite people or let them find you.'),
    ...step('menu', 'Find or create a pod', 'Search for pods to join, or start your own. Your friends are in here too.'),
    ...step('my-pods', 'Your pods', 'The pods you created and joined are here. Open one to read and write posts.'),
    ...(checklist.length ? checklist : step('account', 'Your account', 'Edit your profile here. "Show me around" starts this tour again.'))
  ]
}

/** The tour that shows new users around. `automatic` is for when they didn't ask for it. */
export function useTour() {
  const router = useRouter()
  const { track } = useAnalytics()
  const { mutate: markSeen } = useConvexMutation(api.onboarding.markTourSeen)

  return async function startTour({ automatic = false } = {}) {
    if (running) return
    running = true
    try {
      const [{ driver }] = await Promise.all([import('driver.js'), import('driver.js/dist/driver.css')])
      // At the start, so that leaving in the middle doesn't bring it back
      if (automatic) markSeen({}).catch(() => {})

      let lastStep = 0
      const tour = driver({
        steps: getSteps(),
        popoverClass: 'tour-popover',
        animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        overlayOpacity: 0.7,
        stagePadding: 4,
        stageRadius: 8,
        showProgress: true,
        progressText: '{{current}} of {{total}}',
        prevBtnText: 'Back',
        // Following a link would leave the tour
        disableActiveInteraction: true,
        onHighlightStarted: (_element, _step, { index }) => {
          lastStep = index ?? lastStep
        },
        onDestroyed: (_element, _step, { reason }) => {
          running = false
          stopWatching()
          if (reason === 'done') track('tour_finished')
          else track('tour_skipped', { step: lastStep + 1 })
        }
      })
      // Such as with the browser's Back button
      const stopWatching = router.afterEach(() => tour.destroy())
      tour.drive()
      track('tour_started', { automatic })
    } catch (error) {
      // It isn't worth an error message: the app works without it
      running = false
      console.error(error)
    }
  }
}
