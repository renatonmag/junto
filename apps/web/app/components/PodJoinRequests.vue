<script setup lang="ts">
import { api } from '#convex/api'

// The people waiting to be let into a pod. Only for those who can accept them
const props = defineProps<{ podId: string, full: boolean }>()

const { data: requests, error } = prefetchOnServer(useConvexQuery(api.podJoinRequests.listJoinRequests, { podId: props.podId }, { auth: 'required' }))
</script>

<template>
  <FormAlert v-if="error" type="error" message="Could not load the join requests. Please reload the page." />
  <!-- Takes no space while nobody is waiting -->
  <section v-else-if="requests?.length" aria-label="Waiting to join" class="mt-3 grid min-w-0 gap-3">
    <p v-if="full" class="text-sm text-muted-foreground">
      This pod is full, so nobody can be accepted right now.
    </p>
    <!-- The padding leaves room for the hover background and the focus ring -->
    <ul class="-m-2 grid max-h-80 min-w-0 gap-4 overflow-y-auto p-2">
      <PodJoinRequest v-for="request in requests" :key="request._id" :request="request" :full="full" />
    </ul>
  </section>
</template>
