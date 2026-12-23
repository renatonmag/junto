<script setup lang="ts">
import { Button } from '@/components/ui/button'

// Logged-in users are redirected to the feed
definePageMeta({ auth: 'guest' })
</script>

<template>
  <main class="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
    <h1 class="font-heading text-4xl font-semibold">
      Junto
    </h1>
    <div class="flex gap-2">
      <Button as-child variant="outline">
        <NuxtLink to="/login">Log in</NuxtLink>
      </Button>
      <Button as-child>
        <NuxtLink to="/signup">Create account</NuxtLink>
      </Button>
    </div>
  </main>
</template>
