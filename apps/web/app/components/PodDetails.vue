<script setup lang="ts">
defineProps<{
  podId: string
  pod: {
    title: string
    image: string | null
    description: string
    participants: number
    maxParticipants: number
    joined: boolean
  }
}>()
</script>

<template>
  <article class="grid gap-6">
    <img v-if="pod.image" :src="pod.image" alt="" class="h-56 w-full rounded-md object-cover">
    <header class="grid min-w-0 gap-3">
      <h1 class="font-heading text-4xl font-semibold wrap-break-word">
        {{ pod.title }}
      </h1>
      <PodParticipants :participants="pod.participants" :max-participants="pod.maxParticipants" />
      <PodJoinButton v-if="!pod.joined" :pod-id="podId" :full="pod.participants >= pod.maxParticipants" />
    </header>
    <MarkdownView :key="pod.description" :markdown="pod.description" class="min-w-0" />
  </article>
</template>
