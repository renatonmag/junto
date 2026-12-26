<script setup lang="ts">
import { useMounted, useTimeAgo } from '@vueuse/core'

const props = defineProps<{ time: number }>()

const date = computed(() => new Date(props.time))
// Such as "20 minutes ago". Updates by itself
const timeAgo = useTimeAgo(date)
// The server doesn't know the user's time zone
const mounted = useMounted()
const title = computed(() => mounted.value ? date.value.toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' }) : undefined)
</script>

<template>
  <!-- Time passes between rendering on the server and in the browser -->
  <time :datetime="date.toISOString()" :title="title" class="text-xs text-muted-foreground" data-allow-mismatch="text">
    {{ timeAgo }}
  </time>
</template>
