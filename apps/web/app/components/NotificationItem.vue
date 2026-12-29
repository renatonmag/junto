<script setup lang="ts">
import type { FunctionReturnType } from 'convex/server'
import type { api } from '#convex/api'
import { NuxtLink } from '#components'

const props = defineProps<{
  notification: FunctionReturnType<typeof api.notifications.listNotifications>['page'][number]
  // Whether the user sees it for the first time
  isNew: boolean
}>()

const name = computed(() => props.notification.actor?.name ?? 'Deleted user')
// A deleted pod leaves nothing to open
const link = computed(() => {
  const { podId, postId } = props.notification
  return podId ? { path: `/pods/${podId}`, query: postId ? { post: postId } : {} } : undefined
})
</script>

<template>
  <li class="relative flex min-w-0 items-start gap-3 rounded-lg p-3" :class="isNew && 'bg-primary/10'">
    <UserAvatar :name="name" :image="notification.actor?.image" aria-hidden="true" />
    <div class="min-w-0 flex-1 text-sm">
      <!-- The link's ::after covers the notification, so all of it can be clicked -->
      <component
        :is="link ? NuxtLink : 'p'"
        v-bind="link && { to: link }"
        class="block wrap-anywhere"
        :class="link && 'outline-none after:absolute after:inset-0 after:rounded-lg hover:after:bg-foreground/5 focus-visible:after:ring-3 focus-visible:after:ring-ring/50'"
      >
        <span v-if="isNew" class="sr-only">New: </span>
        <span class="font-semibold">{{ name }}</span>
        <template v-if="notification.type === 'post'">
          posted “{{ notification.postTitle }}” in
        </template>
        <template v-else-if="notification.type === 'comment'">
          commented on your post “{{ notification.postTitle }}” in
        </template>
        <template v-else-if="notification.type === 'join'">
          joined
        </template>
        <template v-else-if="notification.type === 'joinRequest'">
          asked to join
        </template>
        <template v-else-if="notification.type === 'accepted'">
          accepted your request to join
        </template>
        <template v-else-if="notification.type === 'moderator'">
          made you a moderator of
        </template>
        <template v-else-if="notification.type === 'removed'">
          removed you from
        </template>
        <template v-else>
          deleted the pod
        </template>
        <span class="font-semibold">{{ notification.podTitle }}</span>
      </component>
      <TimeAgo :time="notification._creationTime" />
    </div>
    <span v-if="isNew" class="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
  </li>
</template>
