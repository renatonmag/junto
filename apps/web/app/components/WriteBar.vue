<script setup lang="ts">
// The slim bar that people click to start writing
const { user } = useUserSession()
</script>

<template>
  <button type="button" class="flex w-full items-center gap-3 rounded-xl bg-card px-4 py-2 text-left text-muted-foreground shadow-xs ring-1 ring-foreground/10 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
    <UserAvatar v-if="user" :name="user.name" :image="user.image" aria-hidden="true" />
    <slot />
  </button>
</template>
