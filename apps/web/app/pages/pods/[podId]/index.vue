<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

definePageMeta({ layout: { name: 'app', props: { wide: true } }, auth: 'user' })

const podId = String(useRoute().params.podId)
const { data: pod, error } = useConvexQuery(api.pods.getPod, { podId }, { auth: 'required' })

useHead({ title: () => `${pod.value?.title ?? 'Pod'} · Junto` })

// This page is for members. Others can read about the pod and join it there
watch(pod, (value) => {
  if (value && !value.joined) navigateTo(`/pods/${podId}/about`, { replace: true })
}, { immediate: true })
</script>

<template>
  <!-- On small screens the card goes above the rest -->
  <div v-if="pod?.joined" class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
    <div class="grid min-w-0 gap-6">
      <PodWriteBar :pod-id="podId" :pod-title="pod.title" />
      <PodPosts :pod-id="podId" />
    </div>
    <PodCard
      class="order-first lg:order-none"
      :title="pod.title"
      :image="pod.image"
      :description="pod.description"
      :participants="pod.participants"
      :max-participants="pod.maxParticipants"
    />
  </div>
  <FormAlert v-else-if="error" type="error" message="Could not load this pod. Please reload the page." />
  <FormAlert v-else-if="pod === null" type="error" message="This pod does not exist." />
  <Spinner v-else />
</template>
