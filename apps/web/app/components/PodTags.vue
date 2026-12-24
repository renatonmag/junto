<script setup lang="ts">
defineProps<{ tags: string[] }>()
</script>

<template>
  <ul v-if="tags.length" aria-label="Tags" class="flex min-w-0 flex-wrap gap-1.5">
    <li v-for="tag in tags" :key="tag" class="min-w-0 rounded-md bg-secondary px-2 py-0.5 text-xs wrap-break-word text-secondary-foreground">
      {{ tag }}
    </li>
  </ul>
</template>
