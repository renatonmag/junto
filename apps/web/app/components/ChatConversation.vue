<script setup lang="ts">
import type { ChatTarget } from '@/composables/useChat'
import { SendIcon } from '@lucide/vue'
import { useDocumentVisibility } from '@vueuse/core'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { MAX_MESSAGE_LENGTH } from '~~/convex/chatRules'

const props = defineProps<{ target: ChatTarget }>()
const emit = defineEmits<{ closeWindow: [] }>()

const chat = useChat()

const { data, status, error: loadError } = useConvexQuery(api.chats.getChat, { chat: props.target }, { auth: 'required' })
const { mutate: sendMessage, error: sendError, isPending: isSending } = useConvexMutation(api.chats.sendMessage)
const { mutate: acceptConversation, error: acceptError, isPending: isAccepting } = useConvexMutation(api.chats.acceptConversation)
const { mutate: declineConversation, error: declineError, isPending: isDeclining } = useConvexMutation(api.chats.declineConversation)
const { mutate: markRead } = useConvexMutation(api.chats.markRead)

const name = computed(() => data.value?.person?.name ?? 'Deleted account')
const isAnswering = computed(() => isAccepting.value || isDeclining.value)
const canWrite = computed(() => !!data.value?.person && data.value.state !== 'declined')

const hint = computed(() => {
  switch (data.value?.state) {
    case 'new': return `Write your first message to ${name.value}.`
    case 'waiting': return `Waiting for ${name.value} to accept. You can keep writing.`
    case 'declined': return `${name.value} declined this conversation, so you can't write to them.`
    case 'declinedByMe': return 'You declined this conversation. Writing a message opens it again.'
  }
})

const text = ref('')
const textarea = useTemplateRef('textarea')
watch(canWrite, (value) => {
  if (value) textarea.value?.$el.focus()
}, { immediate: true, flush: 'post' })

async function send() {
  const sent = text.value
  if (!sent.trim() || isSending.value) return
  // Right away, so the next message can be written while this one is sent
  text.value = ''
  try {
    await sendMessage({ chat: props.target, text: sent })
  } catch {
    // `sendError` is set. Puts it back, before anything written since
    text.value = [sent, text.value].filter(Boolean).join('\n')
  }
}
function onEnter(event: KeyboardEvent) {
  // Shift+Enter adds a line, and some keyboards use Enter to choose a word
  if (event.shiftKey || event.isComposing) return
  event.preventDefault()
  send()
}

const sendErrorMessage = computed(() => {
  if (isConvexError(sendError.value, 'RATE_LIMITED')) return 'You are sending messages too quickly. Wait a few seconds and try again.'
  if (isConvexError(sendError.value, 'DECLINED')) return 'This person declined the conversation.'
  if (isConvexError(sendError.value, 'TOO_LONG')) return 'This message is too long. Shorten the text.'
  return 'Could not send the message. Please try again.'
})

// The query updates by itself, which removes the buttons. The errors are set when this fails
function accept() {
  if (data.value?.conversationId) acceptConversation({ conversationId: data.value.conversationId }).catch(() => {})
}
async function decline() {
  if (!data.value?.conversationId) return
  try {
    await declineConversation({ conversationId: data.value.conversationId })
  } catch {
    return
  }
  // Another one may have been opened in the meantime
  if (chat.target.value === props.target) chat.target.value = null
}

// Also the messages that arrive while the conversation is open
const visibility = useDocumentVisibility()
watch([() => data.value?.unreadCount, visibility], () => {
  if (!data.value?.conversationId || !data.value.unreadCount || visibility.value !== 'visible') return
  // The next message tries again
  markRead({ conversationId: data.value.conversationId }).catch(() => {})
}, { immediate: true })

// On small screens the window would cover the profile
function onProfile() {
  if (!window.matchMedia('(min-width: 48rem)').matches) emit('closeWindow')
}
</script>

<template>
  <div class="flex flex-col">
    <FormAlert v-if="loadError" type="error" message="Could not load this conversation. Please reload the page." class="m-4" />
    <Spinner v-else-if="status !== 'success'" class="m-4" />
    <p v-else-if="!data" class="p-4 text-muted-foreground">
      This conversation isn't available.
    </p>
    <template v-else>
      <div class="flex items-center gap-3 border-b px-4 py-2">
        <UserAvatar :name="name" :image="data.person?.image" aria-hidden="true" />
        <div class="min-w-0">
          <h3 class="truncate font-semibold">
            <NuxtLink v-if="data.person?.handle" :to="`/profile/${data.person.handle}`" class="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50" @click="onProfile">
              {{ name }}
            </NuxtLink>
            <template v-else>
              {{ name }}
            </template>
          </h3>
          <p v-if="data.person?.handle" class="truncate text-xs text-muted-foreground">
            @{{ data.person.handle }}
          </p>
        </div>
      </div>
      <ChatMessages v-if="data.conversationId" :conversation-id="data.conversationId" class="min-h-0 flex-1" />
      <div v-else class="flex-1" />
      <div class="grid gap-2 border-t p-3">
        <div v-if="data.state === 'request'" class="grid gap-2">
          <p class="text-muted-foreground">
            {{ name }} wants to chat with you. If you decline, they are told and can't write to you.
          </p>
          <div class="flex gap-2">
            <Button type="button" size="sm" :disabled="isAnswering" @click="accept">
              <Spinner v-if="isAccepting" />
              Accept
            </Button>
            <Button type="button" variant="outline" size="sm" :disabled="isAnswering" @click="decline">
              <Spinner v-if="isDeclining" />
              Decline
            </Button>
          </div>
          <FormAlert v-if="acceptError || declineError" type="error" message="Could not save your answer. Please try again." />
        </div>
        <p v-if="hint" role="status" class="wrap-anywhere text-muted-foreground">
          {{ hint }}
        </p>
        <FormAlert v-if="sendError && canWrite" type="error" :message="sendErrorMessage" />
        <form v-if="canWrite" class="flex items-end gap-2" @submit.prevent="send">
          <Textarea
            ref="textarea"
            v-model="text"
            rows="1"
            :maxlength="MAX_MESSAGE_LENGTH"
            :aria-label="`Message to ${name}`"
            placeholder="Write a message"
            class="max-h-32 min-h-9 resize-none"
            @keydown.enter="onEnter"
          />
          <Button type="submit" size="icon" :disabled="!text.trim() || isSending">
            <Spinner v-if="isSending" />
            <SendIcon v-else aria-hidden="true" />
            <span class="sr-only">Send</span>
          </Button>
        </form>
      </div>
    </template>
  </div>
</template>
