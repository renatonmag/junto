<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { PlusIcon } from '@lucide/vue'
import { Dialog, DialogTrigger } from '@/components/ui/dialog'
import { markdownExcerpt, markdownImages } from '~~/convex/markdown'

const props = defineProps<{
  podId: string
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

// The rest are only in the open post
const MAX_THUMBNAILS = 4
const images = computed(() => markdownImages(props.text))

// Kept here, so closing the dialog by accident doesn't lose the text
const comment = ref('')
</script>

<template>
  <Dialog>
    <article class="relative isolate grid gap-3 rounded-xl bg-card p-4 text-card-foreground shadow-xs ring-1 ring-foreground/10">
      <div class="flex min-w-0 items-start justify-between gap-2">
        <PodPostAuthor :author="author" :created-at="createdAt" />
        <!-- Above the title's ::after, which would take the clicks -->
        <PodPostActions v-if="canEdit || canDelete" class="relative z-1" :can-edit="canEdit" :can-delete="canDelete" :pod-id="podId" :post-id="postId" :pod-title="podTitle" :title="title" :text="text" />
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
        <!-- Only a preview: the open post shows them with their descriptions -->
        <ul v-if="images.length" class="mt-3 flex items-center justify-end gap-2" aria-hidden="true">
          <!-- They shrink to stay on one line on small screens -->
          <li v-for="image in images.slice(0, MAX_THUMBNAILS)" :key="image" class="aspect-square w-20 min-w-0">
            <img :src="image" alt="" loading="lazy" referrerpolicy="no-referrer" class="size-full rounded-md bg-muted object-cover">
          </li>
          <li v-if="images.length > MAX_THUMBNAILS" class="shrink-0 rounded-full bg-muted p-1 text-muted-foreground">
            <PlusIcon class="size-4" />
          </li>
        </ul>
      </div>
    </article>
    <PodPostContent v-model:comment="comment" :pod-id="podId" :post-id="postId" :title="title" :text="text" :author="author" :created-at="createdAt" />
  </Dialog>
</template>
