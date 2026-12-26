<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

// Open to everyone
definePageMeta({ layout: 'app', auth: false })

const route = useRoute()
const podId = String(route.params.podId)
const inviteCode = computed(() => route.query.invite ? String(route.query.invite) : undefined)
const { data: pod, error } = prefetchOnServer(useConvexQuery(api.pods.getPod, { podId }))

useHead({ title: () => `${pod.value?.title ?? 'Pod'} · Junto` })
</script>

<template>
  <PodDetails v-if="pod" :pod-id="podId" :pod="pod" :invite-code="inviteCode" />
  <FormAlert v-else-if="error" type="error" message="Could not load this pod. Please reload the page." />
  <FormAlert v-else-if="pod === null" type="error" message="This pod does not exist." />
  <Spinner v-else />
</template>
