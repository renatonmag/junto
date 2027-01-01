<script setup lang="ts">
import type { FunctionReturnType } from 'convex/server'
import { api } from '#convex/api'
import { NuxtLink } from '#components'

const props = defineProps<{
  notification: FunctionReturnType<typeof api.notifications.listNotifications>['page'][number]
}>()

// Highlighted until the user clicks it
const isNew = computed(() => props.notification.seenAt === null)
const { mutate } = useConvexMutation(api.notifications.markSeen)

function markSeen() {
  if (!isNew.value) return
  mutate({ notificationId: props.notification._id }).catch(() => {
    // It stays highlighted, and the next click tries again
  })
}

// The middle button opens the link in a new tab, without a click event
function onAuxClick(event: MouseEvent) {
  if (event.button === 1) markSeen()
}

const name = computed(() => props.notification.actor?.name ?? 'Deleted user')
// A deleted pod leaves nothing to open
const link = computed(() => {
  const { podId, postId } = props.notification
  return podId ? { path: `/pods/${podId}`, query: postId ? { post: postId } : {} } : undefined
})
// Without a link, a click only removes the highlight
const tag = computed(() => link.value ? NuxtLink : isNew.value ? 'button' : 'p')
</script>

<template>
  <li class="relative flex min-w-0 items-start gap-3 rounded-lg p-3" :class="isNew && 'bg-primary/10'">
    <UserAvatar :name="name" :image="notification.actor?.image" aria-hidden="true" />
    <div class="min-w-0 flex-1 text-sm">
      <!-- The ::after of the link or button covers the notification, so all of it can be clicked -->
      <component
        :is="tag"
        v-bind="link ? { to: link } : isNew ? { type: 'button' } : {}"
        class="block text-left wrap-anywhere"
        :class="tag !== 'p' && 'outline-none after:absolute after:inset-0 after:rounded-lg hover:after:bg-foreground/5 focus-visible:after:ring-3 focus-visible:after:ring-ring/50'"
        @click="markSeen"
        @auxclick="onAuxClick"
      >
        <span v-if="isNew" class="sr-only">New: </span>
        <span class="font-semibold">{{ name }}</span>
        <template v-if="notification.type === 'post'">
          posted “{{ notification.postTitle }}” in
        </template>
        <template v-else-if="notification.type === 'comment'">
          {{ notification.isOwnPost ? 'commented on your post' : 'also commented on' }} “{{ notification.postTitle }}” in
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
