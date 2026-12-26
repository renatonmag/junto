<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{ text: string }>()

// The previous results stay while the next ones load, so the list doesn't flicker while typing
const { data: pods, error } = prefetchOnServer(useConvexQuery(api.podSearch.searchPods, () => ({ text: props.text }), { auth: 'required', keepPreviousData: true }))
</script>

<template>
  <FormAlert v-if="error" type="error" message="Could not search the pods. Please try again." />
  <Spinner v-else-if="!pods" />
  <div v-else>
    <p role="status" :class="pods.length ? 'sr-only' : 'text-sm text-muted-foreground'">
      {{ pods.length ? `${pods.length} ${pods.length === 1 ? 'pod' : 'pods'} found` : 'No pods with room match your search.' }}
    </p>
    <ul class="grid gap-6">
      <PodListItem
        v-for="pod in pods"
        :key="pod._id"
        :to="`/pods/${pod._id}/about`"
        :title="pod.title"
        :image="pod.image"
        :excerpt="pod.excerpt"
        :tags="pod.tags"
        :participants="pod.participants"
        :max-participants="pod.maxParticipants"
      />
    </ul>
  </div>
</template>
