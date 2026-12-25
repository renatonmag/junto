<script setup lang="ts">
// How many things are new in a section of the app
defineProps<{
  // Such as "3" or "99+". Undefined while loading
  count?: string | null
  singular: string
  plural: string
  // Sits on the corner of an icon, whose link or button has to be `relative`
  corner?: boolean
}>()
</script>

<template>
  <span v-if="count && count !== '0'" class="rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums" :class="corner ? 'absolute -top-1 -right-1 leading-4' : 'leading-5'">
    {{ count }}
    <span class="sr-only">{{ count === '1' ? singular : plural }}</span>
  </span>
</template>
