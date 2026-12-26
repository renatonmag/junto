<script setup lang="ts">
defineProps<{
  name: string
  image: string | null
  // Null when they have no profile to link to
  handle: string | null
  // Shown next to the @
  note?: string
  // Makes them a button that emits `open`, instead of a link to their profile
  opensDialog?: boolean
}>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <!-- The slot is for what the user can do with this person -->
  <li class="flex min-w-0 flex-wrap items-center gap-3">
    <div class="relative flex min-w-0 flex-1 basis-40 items-center gap-3">
      <UserAvatar :name="name" :image="image" aria-hidden="true" />
      <div class="min-w-0 text-sm">
        <p class="truncate font-semibold">
          <!-- Its ::after covers the photo and the text, so all of it can be clicked -->
          <button v-if="opensDialog" type="button" aria-haspopup="dialog" class="max-w-full truncate outline-none after:absolute after:-inset-2 after:rounded-lg hover:after:bg-foreground/5 focus-visible:after:ring-3 focus-visible:after:ring-ring/50" @click="emit('open')">
            {{ name }}
          </button>
          <NuxtLink v-else-if="handle" :to="`/profile/${handle}`" class="outline-none after:absolute after:-inset-2 after:rounded-lg hover:after:bg-foreground/5 focus-visible:after:ring-3 focus-visible:after:ring-ring/50">
            {{ name }}
          </NuxtLink>
          <template v-else>
            {{ name }}
          </template>
        </p>
        <p v-if="handle || note" class="truncate text-xs text-muted-foreground">
          {{ [handle && `@${handle}`, note].filter(Boolean).join(' · ') }}
        </p>
      </div>
    </div>
    <slot />
  </li>
</template>
