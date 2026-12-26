<script setup lang="ts">
import { api } from '#convex/api'

// The people waiting to be let into a pod. Only for those who can accept them
const props = defineProps<{ podId: string, full: boolean }>()

const id = useId()
const { data: requests, error } = prefetchOnServer(useConvexQuery(api.podJoinRequests.listJoinRequests, { podId: props.podId }, { auth: 'required' }))
</script>

<template>
  <FormAlert v-if="error" type="error" message="Could not load the join requests. Please reload the page." />
  <!-- Takes no space while nobody is waiting -->
  <section v-else-if="requests?.length" :aria-labelledby="id" class="grid min-w-0 gap-3 rounded-lg border p-4">
    <h2 :id="id" class="font-heading font-semibold">
      Waiting to join
    </h2>
    <p v-if="full" class="text-sm text-muted-foreground">
      This pod is full, so nobody can be accepted right now.
    </p>
    <!-- The padding leaves room for the hover background and the focus ring -->
    <ul class="-m-2 grid max-h-80 min-w-0 gap-4 overflow-y-auto p-2">
      <!-- The name takes less space than usual, so the buttons stay next to it in this narrow column -->
      <PersonItem v-for="person in requests" :key="person._id" class="*:first:basis-32" :name="person.name" :image="person.image" :handle="person.handle">
        <PodJoinRequestActions :request-id="person._id" :name="person.name" :full="full" />
      </PersonItem>
    </ul>
  </section>
</template>
