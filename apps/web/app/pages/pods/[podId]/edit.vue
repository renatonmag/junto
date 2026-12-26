<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

definePageMeta({ layout: { name: 'app', props: { wide: true } }, auth: 'user' })
useHead({ title: 'Change About · Junto' })

const podId = String(useRoute().params.podId)
const { data: pod, error } = prefetchOnServer(useConvexQuery(api.pods.getPod, { podId }, { auth: 'required' }))

// The form only needs the pod to start with, so later updates don't replace what is being typed
const initialPod = shallowRef<typeof pod.value>()
// `sync`, because the server runs no other watchers once the query is done
watch(pod, (value) => { initialPod.value ??= value }, { immediate: true, flush: 'sync' })

const details = computed(() => {
  if (!initialPod.value?.isOwner) return
  const { title, image, description, joinMessage, tags, maxParticipants } = initialPod.value
  return { title, image, description, joinMessage, tags, maxParticipants }
})
</script>

<template>
  <PodEditForm v-if="details" :pod-id="podId" :pod="details" />
  <FormAlert v-else-if="initialPod" type="error" message="Only the pod's creator can change it." />
  <FormAlert v-else-if="error" type="error" message="Could not load this pod. Please reload the page." />
  <FormAlert v-else-if="pod === null" type="error" message="This pod does not exist." />
  <Spinner v-else />
</template>
