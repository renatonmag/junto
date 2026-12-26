<script setup lang="ts">
// Always use this to show the logged-in user's email: it hides it in streamer mode
const { user } = useUserSession()
const streamerMode = useStreamerMode()
</script>

<template>
  <!-- A fixed text, not a blur, which can be undone, and which would give away the length -->
  <span v-if="streamerMode"><span aria-hidden="true">••••••••••••</span><span class="sr-only">Email hidden</span></span>
  <span v-else>{{ user?.email }}</span>
</template>
