<script setup lang="ts">
import { ImageIcon, UsersIcon } from '@lucide/vue'

defineProps<{ title: string, image: string | null, participants: number, maxParticipants: number }>()
</script>

<template>
  <li class="flex min-w-0 items-center gap-4">
    <!-- The title next to it says what this is -->
    <img v-if="image" :src="image" alt="" loading="lazy" class="h-16 w-24 shrink-0 rounded-md object-cover">
    <div v-else class="flex h-16 w-24 shrink-0 items-center justify-center rounded-md bg-muted/50 text-muted-foreground dark:bg-input/30">
      <ImageIcon class="size-5" />
    </div>
    <p class="min-w-0 font-semibold wrap-break-word">
      {{ title }}
    </p>
    <p class="ml-auto flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground tabular-nums" title="Participants">
      <UsersIcon class="size-4" aria-hidden="true" />
      <span class="sr-only">Participants:</span>
      {{ participants }}/{{ maxParticipants }}
    </p>
  </li>
</template>
