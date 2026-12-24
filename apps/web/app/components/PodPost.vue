<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { markdownExcerpt } from '~~/convex/markdown'

const props = defineProps<{
  postId: Id<'posts'>
  podTitle: string
  title: string
  // Markdown
  text: string
  // Null when the account no longer exists
  author: { name: string, image: string | null, handle: string | null } | null
  createdAt: number
  // What the user can do with it
  canEdit: boolean
  canDelete: boolean
}>()

// Longer than the two lines that show, on any screen
const PREVIEW_LENGTH = 400
const preview = computed(() => markdownExcerpt(props.text, PREVIEW_LENGTH))
</script>

<template>
  <Dialog>
    <article class="relative isolate grid gap-3 rounded-xl bg-card p-4 text-card-foreground shadow-xs ring-1 ring-foreground/10">
      <div class="flex min-w-0 items-start justify-between gap-2">
        <PodPostAuthor :author="author" :created-at="createdAt" />
        <!-- Above the title's ::after, which would take the clicks -->
        <PodPostActions v-if="canEdit || canDelete" class="relative z-1" :can-edit="canEdit" :can-delete="canDelete" :post-id="postId" :pod-title="podTitle" :title="title" :text="text" />
      </div>
      <div class="min-w-0">
        <h2 class="font-heading text-lg font-semibold wrap-break-word">
          <!-- Its ::after covers the post, so all of it can be clicked -->
          <DialogTrigger class="max-w-full cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl hover:after:bg-foreground/5 focus-visible:after:ring-3 focus-visible:after:ring-ring/50">
            {{ title }}
          </DialogTrigger>
        </h2>
        <p v-if="preview" class="mt-1 line-clamp-2 text-sm wrap-break-word text-muted-foreground">
          {{ preview }}
        </p>
      </div>
    </article>
    <!-- Only the text scrolls when the post is long. The post is its own description -->
    <DialogContent class="max-h-[calc(100svh-4rem)] grid-rows-[auto_auto_minmax(0,1fr)] gap-4 sm:max-w-2xl" :aria-describedby="undefined">
      <PodPostAuthor :author="author" :created-at="createdAt" class="pr-8" />
      <DialogTitle class="min-w-0 font-heading text-2xl leading-tight font-semibold wrap-break-word">
        {{ title }}
      </DialogTitle>
      <MarkdownView :key="text" :markdown="text" class="min-w-0 overflow-y-auto" />
    </DialogContent>
  </Dialog>
</template>
