<script setup lang="ts">
import { useTimeAgo } from '@vueuse/core'

const props = defineProps<{
  // Null when the account no longer exists
  author: { name: string, image: string | null, handle: string | null } | null
  createdAt: number
}>()

const name = computed(() => props.author?.name ?? 'Deleted user')
const profileLink = computed(() => props.author?.handle ? `/profile/${props.author.handle}` : undefined)
const date = computed(() => new Date(props.createdAt))
// Such as "20 minutes ago". Updates by itself
const timeAgo = useTimeAgo(date)
</script>

<template>
  <div class="flex min-w-0 items-center gap-3">
    <!-- The links are above the title's ::after in PodPost, which would take the clicks -->
    <NuxtLink v-if="profileLink" :to="profileLink" class="relative z-1 shrink-0 rounded-full" tabindex="-1" aria-hidden="true">
      <UserAvatar :name="name" :image="author?.image" />
    </NuxtLink>
    <UserAvatar v-else :name="name" :image="author?.image" aria-hidden="true" />
    <div class="min-w-0 text-sm">
      <p class="truncate font-semibold">
        <NuxtLink v-if="profileLink" :to="profileLink" class="relative z-1 rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
          {{ name }}
        </NuxtLink>
        <template v-else>
          {{ name }}
        </template>
      </p>
      <time :datetime="date.toISOString()" :title="date.toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })" class="text-xs text-muted-foreground">
        {{ timeAgo }}
      </time>
    </div>
  </div>
</template>
