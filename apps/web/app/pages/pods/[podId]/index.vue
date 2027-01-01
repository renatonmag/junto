<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

definePageMeta({ layout: { name: 'app', props: { wide: true } }, auth: 'user' })

const route = useRoute()
const podId = String(route.params.podId)
const nuxtApp = useNuxtApp()
const { data: pod, error } = prefetchOnServer(
  useConvexQuery(api.pods.getPod, { podId }, { auth: 'required' }),
  () => nuxtApp.runWithContext(redirectIfNeeded)
)

useHead({ title: () => `${pod.value?.title ?? 'Pod'} · Junto` })

// This page is for members. Others can read about the pod and ask to join it there
function redirectIfNeeded() {
  if (!pod.value) return
  const { invite, ...query } = route.query
  if (!pod.value.joined) return navigateTo({ path: `/pods/${podId}/about`, query: { invite } }, { replace: true })
  // Participants don't need the invite, so it stays unused
  if (invite) return navigateTo({ path: route.path, query }, { replace: true })
}
if (import.meta.client) watch(pod, redirectIfNeeded, { immediate: true })

// Right after creating the pod, start with inviting people
const createdPod = useCreatedPod()
const justCreated = createdPod.value === podId
createdPod.value = null

// A post to open, such as from a notification
const linkedPostId = computed(() => route.query.post ? String(route.query.post) : undefined)

function closeLinkedPost() {
  navigateTo({ query: { ...route.query, post: undefined } }, { replace: true })
}
</script>

<template>
  <!-- On small screens the card goes above the rest -->
  <div v-if="pod?.joined" class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19.5rem]">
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
      <div class="flex gap-2">
        <PodConfiguration :pod-id="podId" :pod-title="pod.title" :is-owner="pod.isOwner" />
        <PodInviteDialog v-if="pod.canInvite" :pod-id="podId" :pod-title="pod.title" :just-created="justCreated" />
      </div>
      <PodJoinRequests v-if="pod.canAcceptJoins" :pod-id="podId" :full="pod.participants >= pod.maxParticipants" />
    </div>
  </div>
  <FormAlert v-else-if="error" type="error" message="Could not load this pod. Please reload the page." />
  <FormAlert v-else-if="pod === null" type="error" message="This pod does not exist." />
  <Spinner v-else />
</template>
