<script setup lang="ts">
import { ArrowLeftIcon, XIcon } from '@lucide/vue'
import { Button } from '@/components/ui/button'

const emit = defineEmits<{ close: [] }>()

const { target } = useChat()

// Lets Escape work right away. A conversation then moves the focus to its text field
const panel = useTemplateRef('panel')
onMounted(() => panel.value?.focus())
</script>

<template>
  <!-- Covers small screens. On large ones, the conversations are next to the open one instead of taking turns with it -->
  <section
    ref="panel"
    role="dialog"
    aria-label="Messages"
    tabindex="-1"
    class="fixed inset-0 z-45 flex flex-col overflow-hidden bg-card text-sm text-card-foreground outline-none md:inset-auto md:right-6 md:bottom-6 md:h-[min(38rem,calc(100svh-3rem))] md:w-96 md:rounded-xl md:shadow-lg md:ring-1 md:ring-foreground/10 lg:w-184"
    @keydown.esc="emit('close')"
  >
    <header class="flex items-center gap-2 border-b py-2 pr-2 pl-4">
      <Button v-if="target" type="button" variant="ghost" size="icon-sm" class="-ml-2 lg:hidden" @click="target = null">
        <ArrowLeftIcon aria-hidden="true" />
        <span class="sr-only">All conversations</span>
      </Button>
      <h2 class="flex-1 font-heading text-base font-semibold">
        Messages
      </h2>
      <Button type="button" variant="ghost" size="icon-sm" @click="emit('close')">
        <XIcon aria-hidden="true" />
        <span class="sr-only">Close messages</span>
      </Button>
    </header>
    <div class="flex min-h-0 flex-1">
      <ChatList class="w-full lg:w-64 lg:shrink-0 lg:border-r" :class="target && 'max-lg:hidden'" />
      <!-- A new one for each conversation, so what is written for one person never goes to another -->
      <ChatConversation v-if="target" :key="JSON.stringify(target)" :target="target" class="min-w-0 flex-1" @close-window="emit('close')" />
      <p v-else class="m-auto max-w-64 flex-1 p-6 text-center text-muted-foreground max-lg:hidden">
        Pick a conversation, or start one with the Message button on someone's profile.
      </p>
    </div>
  </section>
</template>
