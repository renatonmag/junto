<script setup lang="ts">
import { MessageCircleIcon } from '@lucide/vue'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'

// The chat in the bottom-right corner: a round button, or the window that it opens
const { isOpen, reset } = useChat()
const { loggedIn } = useUserSession()
const { consent } = useAnalytics()

const { data: unread } = useConvexQuery(api.chats.countUnread, {}, { auth: 'required' })

const button = useTemplateRef('button')
async function close() {
  isOpen.value = false
  await nextTick()
  button.value?.$el.focus()
}

// The next person to log in on this tab has other conversations
onBeforeUnmount(() => {
  if (!loggedIn.value) reset()
})
</script>

<template>
  <ChatWindow v-if="isOpen" @close="close" />
  <!-- On small screens, above the bar of AppSidebar. AnalyticsBanner takes the corner until it is answered -->
  <Button
    v-else
    ref="button"
    type="button"
    size="icon"
    aria-haspopup="dialog"
    class="fixed z-40 size-12 rounded-full shadow-lg"
    :class="consent === 'pending' ? 'right-3 bottom-64 sm:right-94 sm:bottom-20 md:right-100 md:bottom-6' : 'right-3 bottom-20 md:right-6 md:bottom-6'"
    @click="isOpen = true"
  >
    <MessageCircleIcon class="size-5" aria-hidden="true" />
    <span class="sr-only">Messages</span>
    <NavCount :count="unread" singular="unread" plural="unread" corner />
  </Button>
</template>
