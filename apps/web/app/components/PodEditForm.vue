<script setup lang="ts">
import { api } from '#convex/api'

// `pod` is only the starting point. Unlike a draft, an active pod is visible to
// others, so nothing is saved until the owner submits
const props = defineProps<{
  podId: string
  pod: { title: string, image: string | null, description: string, joinMessage: string, tags: string[], maxParticipants: number }
}>()

const router = useRouter()
const form = ref({ ...props.pod })
const { mutate: updatePod, error } = useConvexMutation(api.podSettings.updatePod)

const errorMessage = computed(() => {
  if (isConvexError(error.value, 'TOO_LONG')) return 'This description is too long to save. Please shorten it.'
  if (isConvexError(error.value, 'TOO_MANY_PARTICIPANTS')) return 'This pod already has more participants than this maximum.'
  return 'Could not save this pod. Please try again.'
})

const submitting = ref(false)
const saved = ref(false)
const changed = computed(() => !saved.value && (
  form.value.title !== props.pod.title
  || form.value.image !== props.pod.image
  || form.value.description !== props.pod.description
  || form.value.joinMessage !== props.pod.joinMessage
  // Tags can't contain commas
  || form.value.tags.join() !== props.pod.tags.join()
  || form.value.maxParticipants !== props.pod.maxParticipants
))

async function submit() {
  submitting.value = true
  try {
    await updatePod({ podId: props.podId, ...form.value })
    saved.value = true
    await router.push('/pods/mine')
  } catch {
    // `error` is set
  } finally {
    submitting.value = false
  }
}

onBeforeRouteLeave(() => !changed.value || window.confirm('Your changes are not saved. Leave anyway?'))

function onBeforeUnload(event: BeforeUnloadEvent) {
  if (changed.value) event.preventDefault()
}
onMounted(() => window.addEventListener('beforeunload', onBeforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload))
</script>

<template>
  <PodForm v-model="form" :pod-id="podId" :submitting="submitting" @submit="submit">
    <template #alert>
      <FormAlert v-if="error" type="error" :message="errorMessage" />
    </template>
    <template #status>
      {{ submitting ? 'Saving…' : changed ? 'Unsaved changes' : '' }}
    </template>
  </PodForm>
</template>
