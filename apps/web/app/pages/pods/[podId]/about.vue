<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

definePageMeta({ layout: 'app', auth: 'user' })

const podId = String(useRoute().params.podId)
const { data: pod, error } = useConvexQuery(api.pods.getPod, { podId }, { auth: 'required' })

useHead({ title: () => `${pod.value?.title ?? 'Pod'} · Junto` })
</script>

<template>
  <PodDetails v-if="pod" :pod-id="podId" :pod="pod" />
  <FormAlert v-else-if="error" type="error" message="Could not load this pod. Please reload the page." />
  <FormAlert v-else-if="pod === null" type="error" message="This pod does not exist." />
  <Spinner v-else />
</template>
