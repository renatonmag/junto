<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { DialogContent, DialogTitle } from '@/components/ui/dialog'

// The content of a dialog that shows a whole post. Goes inside a Dialog
defineProps<{
  podId: string
  postId: Id<'posts'>
  title: string
  // Markdown
  text: string
  // Null when the account no longer exists
  author: { name: string, image: string | null, handle: string | null } | null
  createdAt: number
}>()

// The comment being written
const comment = defineModel<string>('comment', { default: '' })

const comments = useTemplateRef('comments')

// The new comment is at the top of the list, which a long post can push out of view
function showComments() {
  comments.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}
</script>

<template>
  <!-- Only the text and comments scroll when they are long. The post is its own description -->
  <DialogContent class="max-h-[calc(100svh-4rem)] grid-rows-[auto_auto_minmax(0,1fr)_auto] gap-4 sm:max-w-2xl" :aria-describedby="undefined">
    <PodPostAuthor :author="author" :created-at="createdAt" class="pr-8" />
    <DialogTitle class="min-w-0 font-heading text-2xl leading-tight font-semibold wrap-break-word">
      {{ title }}
    </DialogTitle>
    <!-- Without the padding, the corners of the turning spinner make it scroll -->
    <div class="grid min-w-0 content-start gap-6 pb-1 overflow-y-auto">
      <MarkdownView :key="text" :markdown="text" class="min-w-0" />
      <div ref="comments" class="min-w-0 border-t pt-4">
        <PodComments :pod-id="podId" :post-id="postId" />
      </div>
    </div>
    <PodCommentBar v-model="comment" :pod-id="podId" :post-id="postId" @posted="showComments" />
  </DialogContent>
</template>
