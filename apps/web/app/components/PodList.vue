<script setup lang="ts">
import type { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{
  query: typeof api.pods.listMyPods | typeof api.pods.listJoinedPods | typeof api.pods.listActivePods
  emptyMessage: string
  // Opens each pod's about page instead of the pod itself
  toAbout?: boolean
  // Adds a menu to each pod. Only for pods that the user created
  editable?: boolean
}>()

const { data: pods, status, error, isDone, isLoadingMore, loadMore } = useConvexPaginatedQuery(props.query, {}, { numItems: 50, auth: 'required' })
</script>

<template>
  <FormAlert v-if="error" type="error" message="Could not load the pods. Please reload the page." />
  <Spinner v-else-if="status !== 'success'" />
  <p v-else-if="!pods.length" class="text-sm text-muted-foreground">
    {{ emptyMessage }}
  </p>
  <div v-else>
    <ul class="grid gap-6">
      <PodListItem
        v-for="pod in pods"
        :key="pod._id"
        :to="toAbout ? `/pods/${pod._id}/about` : `/pods/${pod._id}`"
        :title="pod.title"
        :image="pod.image"
        :excerpt="pod.excerpt"
        :participants="pod.participants"
        :max-participants="pod.maxParticipants"
      >
        <template v-if="editable" #actions>
          <PodActions :pod-id="pod._id" :title="pod.title" />
        </template>
      </PodListItem>
    </ul>
    <Button v-if="!isDone" variant="outline" class="mt-6" :disabled="isLoadingMore" @click="loadMore()">
      <Spinner v-if="isLoadingMore" />
      Load more
    </Button>
  </div>
</template>
