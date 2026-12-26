<script setup lang="ts">
defineProps<{
  podId: string
  // From an invite link
  inviteCode?: string
  pod: {
    title: string
    image: string | null
    description: string
    joinMessage: string
    tags: string[]
    participants: number
    maxParticipants: number
    joined: boolean
    requested: boolean
  }
}>()
</script>

<template>
  <article class="grid gap-6">
    <img v-if="pod.image" :src="pod.image" alt="" class="aspect-video w-full rounded-md object-cover">
    <header class="grid min-w-0 gap-3">
      <h1 class="font-heading text-4xl font-semibold wrap-break-word">
        {{ pod.title }}
      </h1>
      <PodTags :tags="pod.tags" />
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <!-- Only participants can see who is in the pod -->
        <PodParticipantList v-if="pod.joined" :pod-id="podId">
          <button type="button" class="justify-self-start rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
            <PodParticipants :participants="pod.participants" :max-participants="pod.maxParticipants" />
          </button>
        </PodParticipantList>
        <PodParticipants v-else :participants="pod.participants" :max-participants="pod.maxParticipants" />
        <p v-if="pod.participants >= pod.maxParticipants" class="text-sm text-muted-foreground">
          This pod is full
        </p>
      </div>
      <PodJoinButton v-if="!pod.joined" :pod-id="podId" :pod-title="pod.title" :join-message="pod.joinMessage" :invite-code="inviteCode" :requested="pod.requested" :participants="pod.participants" :max-participants="pod.maxParticipants" />
    </header>
    <MarkdownView :key="pod.description" :markdown="pod.description" class="min-w-0" />
  </article>
</template>
