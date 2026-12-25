<script setup lang="ts">
import { ImageIcon } from '@lucide/vue'

defineProps<{
  // The page the pod opens
  to: string
  title: string
  image: string | null
  // Start of the description, as plain text
  excerpt: string
  tags: string[]
  participants: number
  maxParticipants: number
}>()
</script>

<template>
  <!-- On small screens the image goes above the text, which wouldn't fit next to it -->
  <li class="relative flex min-w-0 flex-col gap-3 sm:flex-row sm:gap-4">
    <!-- The title next to it says what this is -->
    <img v-if="image" :src="image" alt="" loading="lazy" class="aspect-video w-full shrink-0 rounded-md object-cover sm:w-55 sm:self-start">
    <div v-else class="flex aspect-video w-full shrink-0 items-center justify-center rounded-md bg-muted/50 text-muted-foreground sm:w-55 sm:self-start dark:bg-input/30">
      <ImageIcon class="size-8" />
    </div>
    <div class="min-w-0 flex-1">
      <div class="flex items-start justify-between gap-4">
        <p class="min-w-0 font-semibold wrap-break-word">
          <!-- Its ::after covers the row, so all of it can be clicked -->
          <NuxtLink :to="to" class="outline-none after:absolute after:-inset-2 after:rounded-lg hover:after:bg-foreground/5 focus-visible:after:ring-3 focus-visible:after:ring-ring/50">
            {{ title }}
          </NuxtLink>
        </p>
        <div class="flex shrink-0 items-start gap-2">
          <PodParticipants :participants="participants" :max-participants="maxParticipants" class="h-6" />
          <!-- Above the link that covers the row -->
          <div v-if="$slots.actions" class="relative z-1 -mt-1">
            <slot name="actions" />
          </div>
        </div>
      </div>
      <p v-if="excerpt" class="mt-1 line-clamp-3 text-sm wrap-break-word text-muted-foreground">
        {{ excerpt }}
      </p>
      <PodTags :tags="tags" class="mt-2" />
    </div>
  </li>
</template>
