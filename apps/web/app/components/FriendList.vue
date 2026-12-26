<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{
  // Lists the requests that wait for the user's answer, instead of their friends
  requests?: boolean
  emptyMessage: string
}>()

const { data: people, status, error, isDone, isLoadingMore, loadMore } = prefetchOnServer(useConvexPaginatedQuery(
  props.requests ? api.friends.listRequests : api.friends.listFriends,
  {},
  { numItems: 20, auth: 'required' }
))
</script>

<template>
  <FormAlert v-if="error" type="error" message="Could not load this list. Please reload the page." />
  <Spinner v-else-if="status !== 'success'" />
  <p v-else-if="!people.length && isDone" class="text-sm text-muted-foreground">
    {{ emptyMessage }}
  </p>
  <div v-else class="min-w-0">
    <ul class="grid gap-5">
      <PersonItem v-for="person in people" :key="person.key" :name="person.name" :image="person.image" :handle="person.handle">
        <FriendRequestActions v-if="requests && person.handle" :handle="person.handle" :name="person.name" />
      </PersonItem>
    </ul>
    <Button v-if="!isDone" variant="outline" class="mt-6" :disabled="isLoadingMore" @click="loadMore()">
      <Spinner v-if="isLoadingMore" />
      Load more
    </Button>
  </div>
</template>
