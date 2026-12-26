<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

definePageMeta({ layout: { name: 'app', props: { wide: true } }, auth: 'user' })
useHead({ title: 'Create Pod · Junto' })

const podId = String(useRoute().params.podId)
const { data: draft, error } = prefetchOnServer(useConvexQuery(api.pods.getDraft, { podId }, { auth: 'required' }))

// The form only needs the draft to start with. Keeping that first version also
// keeps the form in place when submitting makes the pod stop being a draft
const initialDraft = shallowRef<typeof draft.value>()
// `sync`, because the server runs no other watchers once the query is done
watch(draft, (value) => { initialDraft.value ??= value }, { immediate: true, flush: 'sync' })

const errorMessage = computed(() => isConvexError(error.value, 'POD_LIMIT_REACHED')
  ? 'You have reached your maximum number of pods.'
  : 'Could not load this draft. Please reload the page.')
</script>

<template>
  <PodDraftForm v-if="initialDraft" :pod-id="podId" :draft="initialDraft" />
  <FormAlert v-else-if="error" type="error" :message="errorMessage" />
  <FormAlert v-else-if="draft === null" type="error" message="This draft does not exist." />
  <Spinner v-else />
</template>
