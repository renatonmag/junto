<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

definePageMeta({ layout: 'app', auth: 'user' })
useHead({ title: 'Notifications · Junto' })

const { data: notifications, status, error, isDone, isLoadingMore, loadMore } = prefetchOnServer(useConvexPaginatedQuery(api.notifications.listNotifications, {}, { numItems: 20, auth: 'required' }))

// Opening the page marks everything as seen. What was new stays highlighted until the user leaves
const firstSeenAt = useMarkNotificationsSeen()
const newIds = ref(new Set<string>())
// `sync`, because the server runs no other watchers once the query is done
watch([notifications, firstSeenAt], () => {
  for (const { _id, seenAt } of notifications.value ?? []) {
    if (seenAt === null || (firstSeenAt.value && seenAt >= firstSeenAt.value)) newIds.value.add(_id)
  }
}, { immediate: true, flush: 'sync' })
</script>

<template>
  <div>
    <h1 class="mb-6 font-heading text-2xl font-semibold">
      Notifications
    </h1>
    <FormAlert v-if="error" type="error" message="Could not load your notifications. Please reload the page." />
    <Spinner v-else-if="status !== 'success'" />
    <p v-else-if="!notifications.length && isDone" class="text-sm text-muted-foreground">
      You have no notifications yet. You'll see here what happens in your pods.
    </p>
    <div v-else class="min-w-0">
      <ul class="-mx-3 grid gap-1">
        <NotificationItem v-for="notification in notifications" :key="notification._id" :notification="notification" :is-new="newIds.has(notification._id)" />
      </ul>
      <Button v-if="!isDone" variant="outline" class="mt-6" :disabled="isLoadingMore" @click="loadMore()">
        <Spinner v-if="isLoadingMore" />
        Load more
      </Button>
    </div>
  </div>
</template>
