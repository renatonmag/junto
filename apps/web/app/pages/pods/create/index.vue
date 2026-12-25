<script setup lang="ts">
import { until } from '@vueuse/core'
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

// Starts a draft and continues on its own page, /pods/create/<podId>
definePageMeta({ layout: { name: 'app', props: { wide: true } }, auth: 'user' })
useHead({ title: 'Create Pod · Junto' })

const { isAuthenticated } = useConvexAuth()
const { mutate: createDraft, error } = useConvexMutation(api.pods.createDraft)

let left = false
onBeforeUnmount(() => { left = true })

onMounted(async () => {
  await until(isAuthenticated).toBe(true)
  if (left) return
  // `error` is set when this fails
  const podId = await createDraft().catch(() => null)
  if (podId && !left) await navigateTo(`/pods/create/${podId}`, { replace: true })
})

const errorMessage = computed(() => isConvexError(error.value, 'POD_LIMIT_REACHED')
  ? 'You have reached your maximum number of pods.'
  : 'Could not start a draft. Please reload the page.')
</script>

<template>
  <FormAlert v-if="error" type="error" :message="errorMessage" />
  <Spinner v-else />
</template>
