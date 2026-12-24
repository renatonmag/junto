<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

definePageMeta({ layout: { name: 'app', props: { wide: true } }, auth: 'user' })

const route = useRoute()
const podId = String(route.params.podId)
const { data: pod, error } = useConvexQuery(api.pods.getPod, { podId }, { auth: 'required' })

useHead({ title: () => `${pod.value?.title ?? 'Pod'} · Junto` })

// This page is for members. Others can read about the pod and join it there
watch(pod, (value) => {
  if (value && !value.joined) navigateTo(`/pods/${podId}/about`, { replace: true })
}, { immediate: true })

useMarkNotificationsSeen(podId)

// A post to open, such as from a notification
const linkedPostId = computed(() => route.query.post ? String(route.query.post) : undefined)

function closeLinkedPost() {
  navigateTo({ query: { ...route.query, post: undefined } }, { replace: true })
}
</script>

<template>
  <!-- On small screens the card goes above the rest -->
  <div v-if="pod?.joined" class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
    <div class="grid min-w-0 gap-6">
      <PodWriteBar :pod-id="podId" :pod-title="pod.title" />
      <PodPosts :pod-id="podId" :pod-title="pod.title" />
      <PodLinkedPost v-if="linkedPostId" :key="linkedPostId" :pod-id="podId" :post-id="linkedPostId" @close="closeLinkedPost" />
    </div>
    <div class="order-first grid min-w-0 gap-3 lg:order-none">
      <PodCard
        :pod-id="podId"
        :title="pod.title"
        :image="pod.image"
        :description="pod.description"
        :participants="pod.participants"
        :max-participants="pod.maxParticipants"
      />
      <PodConfiguration :pod-id="podId" :pod-title="pod.title" :is-owner="pod.isOwner" />
    </div>
  </div>
  <FormAlert v-else-if="error" type="error" message="Could not load this pod. Please reload the page." />
  <FormAlert v-else-if="pod === null" type="error" message="This pod does not exist." />
  <Spinner v-else />
</template>
