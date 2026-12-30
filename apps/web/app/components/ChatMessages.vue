<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { useIntersectionObserver } from '@vueuse/core'
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'
import { linkify } from '@/lib/linkify'

const props = defineProps<{ conversationId: Id<'conversations'> }>()

// The time shows again after this long without messages
const TIME_GAP = 15 * 60 * 1000

const { data, status, error, isDone, isLoadingMore, loadMore } = useConvexPaginatedQuery(api.chats.listMessages, { conversationId: props.conversationId }, { numItems: 30, auth: 'required' })

// Oldest first, unlike the query
const messages = computed(() => data.value.toReversed().map((message, index, all) => {
  const previous = all[index - 1]
  return {
    ...message,
    parts: linkify(message.text),
    showsTime: !previous || message._creationTime - previous._creationTime > TIME_GAP
  }
}))

// Loads older messages when the top is near
const scroller = useTemplateRef('scroller')
const top = useTemplateRef('top')
const nearTop = ref(false)
useIntersectionObserver(top, ([entry]) => {
  nearTop.value = !!entry?.isIntersecting
}, { root: scroller, rootMargin: '200px 0px 0px' })
// One page may not be enough to fill the window
watch([nearTop, isLoadingMore, isDone, status], () => {
  if (nearTop.value && !isLoadingMore.value && !isDone.value && status.value === 'success') loadMore()
}, { flush: 'post' })
</script>

<template>
  <!-- Reversed, so it starts at the bottom and stays there when messages arrive -->
  <div ref="scroller" tabindex="0" aria-label="Messages in this conversation" role="region" class="flex flex-col-reverse overflow-y-auto overscroll-contain px-4 outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring/50">
    <div class="py-4">
      <div ref="top" />
      <FormAlert v-if="error" type="error" message="Could not load the messages. Please reload the page." />
      <Spinner v-else-if="status !== 'success' || isLoadingMore" class="mx-auto mb-2" />
      <ol role="log" aria-label="Messages" class="grid gap-1">
        <li v-for="message in messages" :key="message._id" class="grid min-w-0" :class="message.isMine ? 'justify-items-end' : 'justify-items-start'">
          <TimeAgo v-if="message.showsTime" :time="message._creationTime" class="my-2 justify-self-center" />
          <p class="max-w-[85%] rounded-2xl px-3 py-1.5 wrap-anywhere whitespace-pre-wrap" :class="message.isMine ? 'bg-primary text-primary-foreground' : 'bg-muted'">
            <span class="sr-only">{{ message.isMine ? 'You: ' : 'Them: ' }}</span><template v-for="(part, index) in message.parts" :key="index"><a v-if="part.isLink" :href="part.text" target="_blank" rel="noopener noreferrer nofollow" class="underline underline-offset-2">{{ part.text }}</a><template v-else>{{ part.text }}</template></template>
          </p>
        </li>
      </ol>
    </div>
  </div>
</template>
