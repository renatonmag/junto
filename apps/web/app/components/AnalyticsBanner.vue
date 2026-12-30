<script setup lang="ts">
import { Button } from '@/components/ui/button'

const { consent, answer } = useAnalytics()
</script>

<!-- Like AnalyticsBanner.astro in the landing page, which has no Decline -->
<template>
  <!-- On small screens, above the bar of AppSidebar -->
  <section
    v-if="consent === 'pending'"
    aria-label="Analytics"
    class="fixed right-3 bottom-20 left-3 z-40 grid gap-3 rounded-xl bg-card p-4 text-sm text-card-foreground shadow-lg ring-1 ring-foreground/10 sm:left-auto sm:w-88 md:right-6 md:bottom-6"
  >
    <p>
      Can we use cookies to see how people use Juntô? We never record what you write.
      <NuxtLink to="/privacy" class="underline underline-offset-4">Privacy</NuxtLink>
    </p>
    <div class="grid grid-cols-2 gap-2">
      <Button type="button" variant="outline" @click="answer(false)">
        Decline
      </Button>
      <Button type="button" variant="outline" @click="answer(true)">
        Accept
      </Button>
    </div>
  </section>
</template>
