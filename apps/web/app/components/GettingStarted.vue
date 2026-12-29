<script setup lang="ts">
import { CircleCheckIcon, CircleIcon, XIcon } from '@lucide/vue'
import { NuxtLink } from '#components'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'

// The first things to do on Juntô. Each one ticks itself off
const { data: done } = prefetchOnServer(useConvexQuery(api.onboarding.getChecklist, {}, { auth: 'required' }))
const { mutate: hideChecklist } = useConvexMutation(api.onboarding.hideChecklist)
const { track } = useAnalytics()
const editingProfile = useEditingProfile()

// Where people write posts and find each other. Without a pod, they need one first
const podPath = computed(() => done.value?.podId ? `/pods/${done.value.podId}` : '/pods')

const steps = computed(() => done.value && [
  { label: 'Add a profile picture', done: done.value.picture },
  { label: 'Join or create a pod', hint: 'Find one about something you like.', to: '/pods', done: done.value.pod },
  { label: 'Write your first post', hint: 'In one of your pods.', to: podPath.value, done: done.value.post },
  { label: 'Add a friend', hint: 'Open the profile of someone in a pod.', to: podPath.value, done: done.value.friend }
])
const doneCount = computed(() => steps.value?.filter(step => step.done).length ?? 0)
const allDone = computed(() => !!steps.value && doneCount.value === steps.value.length)

// Whether the last step was done just now. Someone who did everything before never sees the checklist
const finished = ref(false)
const closed = ref(false)

watch([steps, allDone], ([, isDone], [previousSteps, wasDone]) => {
  if (!isDone || !previousSteps || wasDone) return
  finished.value = true
  track('checklist_finished')
  // Otherwise undoing a step, such as leaving a pod, would bring it back
  hideChecklist({}).catch(() => {})
})

async function close() {
  closed.value = true
  // Already hidden
  if (finished.value) return
  track('checklist_hidden', { done: doneCount.value })
  try {
    await hideChecklist({})
  } catch {
    closed.value = false
  }
}
</script>

<template>
  <!-- Above AppSidebar, whose height is 20.25rem, and below the logo. On small screens, at the top of My pods, where users land -->
  <section
    v-if="!closed && (finished || (steps && !allDone))"
    data-tour="checklist"
    aria-labelledby="getting-started"
    class="rounded-xl bg-card p-4 text-sm text-card-foreground ring-1 ring-foreground/10 max-md:mb-6 md:fixed md:bottom-84 md:left-3 md:z-30 md:max-h-[calc(100svh-26rem)] md:w-54 md:overflow-y-auto"
    :class="$route.path !== '/pods/mine' && 'max-md:hidden'"
  >
    <div class="flex items-center justify-between gap-2">
      <h2 id="getting-started" class="font-heading font-semibold">
        {{ finished ? 'You\'re all set' : 'Getting started' }}
      </h2>
      <Button type="button" variant="ghost" size="icon-xs" class="-mr-1" @click="close">
        <XIcon />
        <span class="sr-only">Hide getting started</span>
      </Button>
    </div>
    <p class="text-xs text-muted-foreground" aria-live="polite">
      {{ finished ? 'You know your way around now. Have fun!' : `${doneCount} of ${steps?.length} done` }}
    </p>
    <ul v-if="!finished" class="-mx-2 mt-2 grid gap-0.5">
      <li v-for="step in steps" :key="step.label">
        <div v-if="step.done" class="flex gap-2 px-2 py-1 text-muted-foreground">
          <CircleCheckIcon class="mt-0.5 size-4 shrink-0" />
          <span><span class="line-through">{{ step.label }}</span><span class="sr-only"> (done)</span></span>
        </div>
        <component
          :is="step.to ? NuxtLink : 'button'"
          v-else
          v-bind="step.to ? { to: step.to } : { type: 'button', onClick: () => { editingProfile = true } }"
          class="flex w-full gap-2 rounded-md px-2 py-1 text-left outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <CircleIcon class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <span>
            <span class="font-medium">{{ step.label }}</span>
            <span v-if="step.hint" class="block text-xs text-muted-foreground">{{ step.hint }}</span>
          </span>
        </component>
      </li>
    </ul>
  </section>
</template>
