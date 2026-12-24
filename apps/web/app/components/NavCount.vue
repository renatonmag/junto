<script setup lang="ts">
// How many things are new in a section of the sidebar. The link it's in has to be `relative`
defineProps<{
  // Such as "3" or "99+". Undefined while loading
  count?: string | null
  singular: string
  plural: string
}>()
</script>

<template>
  <!-- On phones it sits on the link's corner, as the bar has no room for it -->
  <span v-if="count && count !== '0'" class="rounded-full bg-primary px-1.5 text-xs leading-5 max-sm:absolute max-sm:-top-2.5 max-sm:-right-2 max-sm:leading-4 text-primary-foreground tabular-nums">
    {{ count }}
    <span class="sr-only">{{ count === '1' ? singular : plural }}</span>
  </span>
</template>
