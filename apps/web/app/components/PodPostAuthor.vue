<script setup lang="ts">
import { useTimeAgo } from '@vueuse/core'

const props = defineProps<{
  // Null when the account no longer exists
  author: { name: string, image: string | null } | null
  createdAt: number
}>()

const name = computed(() => props.author?.name ?? 'Deleted user')
const date = computed(() => new Date(props.createdAt))
// Such as "20 minutes ago". Updates by itself
const timeAgo = useTimeAgo(date)
</script>

<template>
  <div class="flex min-w-0 items-center gap-3">
    <UserAvatar :name="name" :image="author?.image" aria-hidden="true" />
    <div class="min-w-0 text-sm">
      <p class="truncate font-semibold">
        {{ name }}
      </p>
      <time :datetime="date.toISOString()" :title="date.toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })" class="text-xs text-muted-foreground">
        {{ timeAgo }}
      </time>
    </div>
  </div>
</template>
