<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

const { target } = useChat()

const { data: conversations, status, error, isDone, isLoadingMore, loadMore } = useConvexPaginatedQuery(api.chats.listConversations, {}, { numItems: 20, auth: 'required' })

function isSelected(conversationId: Id<'conversations'>, handle?: string | null) {
  if (!target.value) return false
  return 'handle' in target.value ? target.value.handle === handle : target.value.conversationId === conversationId
}
</script>

<template>
  <nav aria-label="Conversations" class="overflow-y-auto overscroll-contain p-2">
    <FormAlert v-if="error" type="error" message="Could not load your conversations. Please reload the page." />
    <Spinner v-else-if="status !== 'success'" class="m-2" />
    <p v-else-if="!conversations.length && isDone" class="p-2 text-muted-foreground">
      No conversations yet.<span class="lg:hidden"> Start one with the Message button on someone's profile.</span>
    </p>
    <template v-else>
      <ul class="grid gap-1">
        <li v-for="{ conversationId, person, text, isMine, lastMessageAt, unreadCount } in conversations" :key="conversationId" class="min-w-0">
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-lg p-2 text-left outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current]:bg-foreground/10"
            :aria-current="isSelected(conversationId, person?.handle) || undefined"
            @click="target = { conversationId }"
          >
            <UserAvatar :name="person?.name ?? '?'" :image="person?.image" aria-hidden="true" />
            <span class="grid min-w-0 flex-1">
              <span class="flex items-baseline gap-2">
                <span class="min-w-0 flex-1 truncate font-semibold">{{ person?.name ?? 'Deleted account' }}</span>
                <TimeAgo :time="lastMessageAt" class="shrink-0" />
              </span>
              <span class="flex items-center gap-2">
                <span class="min-w-0 flex-1 truncate" :class="unreadCount ? 'font-medium' : 'text-muted-foreground'">{{ isMine ? 'You: ' : '' }}{{ text }}</span>
                <NavCount :count="unreadCount > 99 ? '99+' : String(unreadCount)" singular="unread" plural="unread" />
              </span>
            </span>
          </button>
        </li>
      </ul>
      <Button v-if="!isDone" type="button" variant="ghost" size="sm" class="mt-2 w-full" :disabled="isLoadingMore" @click="loadMore()">
        <Spinner v-if="isLoadingMore" />
        Load more
      </Button>
    </template>
  </nav>
</template>
