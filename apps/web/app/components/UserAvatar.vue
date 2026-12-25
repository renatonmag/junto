<script setup lang="ts">
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const props = defineProps<{ name: string, image?: string | null }>()

const initials = computed(() => {
  const words = props.name.trim().split(/\s+/)
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words
  return letters.map(word => word?.charAt(0)).join('').toUpperCase()
})
</script>

<template>
  <Avatar>
    <AvatarImage v-if="image" :src="image" alt="" referrer-policy="no-referrer" />
    <AvatarFallback class="bg-foreground/10 text-xs text-foreground">
      {{ initials }}
    </AvatarFallback>
  </Avatar>
</template>
