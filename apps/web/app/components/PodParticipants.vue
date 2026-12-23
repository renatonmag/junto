<script setup lang="ts">
import { UsersIcon } from '@lucide/vue'

defineProps<{ participants: number, maxParticipants: number }>()
</script>

<template>
  <p class="flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums" title="Participants">
    <UsersIcon class="size-4" aria-hidden="true" />
    <span class="sr-only">Participants:</span>
    {{ participants }}/{{ maxParticipants }}
  </p>
</template>
