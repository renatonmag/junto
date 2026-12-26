<script setup lang="ts">
import { Button } from '@/components/ui/button'

// Takes the place of AppSidebar for visitors who aren't logged in. Both links lead back to this page
const route = useRoute()
const query = computed(() => ({ redirect: route.fullPath }))
</script>

<template>
  <!-- Same place and colours as AppSidebar -->
  <aside aria-label="Join Juntô" class="fixed bottom-0 left-0 z-40 flex w-full items-center justify-center gap-2 bg-background bg-linear-to-b from-muted/50 to-muted/50 p-3 text-sidebar-accent-foreground md:w-60 md:flex-col md:items-stretch md:rounded-tr-lg md:px-6 md:py-7 dark:from-input/30 dark:to-input/30">
    <p class="text-sm max-md:hidden">
      Create and join groups about anything you like.
    </p>
    <Button as-child class="max-md:flex-1">
      <NuxtLink :to="{ path: '/signup', query }">
        Create account
      </NuxtLink>
    </Button>
    <Button as-child variant="outline" class="max-md:flex-1">
      <NuxtLink :to="{ path: '/login', query }">
        Log in
      </NuxtLink>
    </Button>
  </aside>
</template>
