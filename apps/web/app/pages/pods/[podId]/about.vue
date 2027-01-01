<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'
import { markdownExcerpt } from '~~/convex/markdown'

// Open to everyone
definePageMeta({ layout: 'app', auth: false })

const route = useRoute()
const podId = String(route.params.podId)
const inviteCode = computed(() => route.query.invite ? String(route.query.invite) : undefined)
const { data: pod, error } = prefetchOnServer(useConvexQuery(api.pods.getPod, { podId }))

useHead({ title: () => `${pod.value?.title ?? 'Pod'} · Junto` })

// What other apps show when someone shares a link to the pod. Without an og:url, as they
// could then open that one instead of the link that was shared, and lose its invite
const { origin } = useRequestURL()
const preview = computed(() => pod.value && {
  title: pod.value.title,
  description: `${pod.value.participants} of ${pod.value.maxParticipants} spots taken · ${markdownExcerpt(pod.value.description, 150)}`,
  image: pod.value.image ?? `${origin}/link-preview.png`
})
useSeoMeta({
  description: () => preview.value?.description,
  ogSiteName: 'Juntô',
  ogType: 'website',
  ogTitle: () => preview.value?.title,
  ogDescription: () => preview.value?.description,
  ogImage: () => preview.value?.image,
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <PodDetails v-if="pod" :pod-id="podId" :pod="pod" :invite-code="inviteCode" />
  <FormAlert v-else-if="error" type="error" message="Could not load this pod. Please reload the page." />
  <FormAlert v-else-if="pod === null" type="error" message="This pod does not exist." />
  <Spinner v-else />
</template>
