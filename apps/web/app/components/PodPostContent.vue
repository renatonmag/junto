<script setup lang="ts">
import { DialogContent, DialogTitle } from '@/components/ui/dialog'

// The content of a dialog that shows a whole post. Goes inside a Dialog
defineProps<{
  title: string
  // Markdown
  text: string
  // Null when the account no longer exists
  author: { name: string, image: string | null, handle: string | null } | null
  createdAt: number
}>()
</script>

<template>
  <!-- Only the text scrolls when the post is long. The post is its own description -->
  <DialogContent class="max-h-[calc(100svh-4rem)] grid-rows-[auto_auto_minmax(0,1fr)] gap-4 sm:max-w-2xl" :aria-describedby="undefined">
    <PodPostAuthor :author="author" :created-at="createdAt" class="pr-8" />
    <DialogTitle class="min-w-0 font-heading text-2xl leading-tight font-semibold wrap-break-word">
      {{ title }}
    </DialogTitle>
    <MarkdownView :key="text" :markdown="text" class="min-w-0 overflow-y-auto" />
  </DialogContent>
</template>
