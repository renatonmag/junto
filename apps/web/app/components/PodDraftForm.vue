<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'

// `draft` is only the starting point: later updates of it are this form's own saves
const props = defineProps<{
  podId: string
  draft: { title: string, image: string | null, description: string, joinMessage: string, tags: string[], maxParticipants: number }
}>()

const router = useRouter()
const { track } = useAnalytics()
const createdPod = useCreatedPod()
const form = ref({ ...props.draft })
const { mutate: updateDraft } = useConvexMutation(api.pods.updateDraft)
const { status, error, flush } = useAutosave(form, draft => updateDraft({ podId: props.podId, ...draft }))

const saveError = computed(() => isConvexError(error.value, 'TOO_LONG')
  ? 'This draft is too long to save. Shorten the description.'
  : 'Could not save this draft.')

const { mutate: submitDraft, error: submitError } = useConvexMutation(api.pods.submitDraft)
const submitErrorMessage = computed(() => isConvexError(submitError.value, 'POD_LIMIT_REACHED')
  ? 'You have reached your maximum number of pods. Your draft is saved.'
  : 'Could not submit this pod. Please try again.')
const submitting = ref(false)

async function submit() {
  submitting.value = true
  try {
    await flush()
    // The alert for a failed save is already showing
    if (status.value !== 'saved') return
    await submitDraft({ podId: props.podId })
    track('pod_created')
    createdPod.value = props.podId
    await router.push(`/pods/${props.podId}`)
  } catch {
    // `submitError` is set
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <PodForm v-model="form" :pod-id="podId" :submitting="submitting" @submit="submit">
    <template #alert>
      <div v-if="status === 'error'" class="flex items-center gap-2">
        <FormAlert type="error" :message="saveError" />
        <Button type="button" variant="outline" @click="flush">
          Try again
        </Button>
      </div>
      <FormAlert v-else-if="submitError" type="error" :message="submitErrorMessage" />
    </template>
    <template #status>
      {{ { saved: 'Draft saved', saving: 'Saving…', error: 'Not saved' }[status] }}
    </template>
  </PodForm>
</template>
