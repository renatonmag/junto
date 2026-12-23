<script setup lang="ts">
import { api } from '#convex/api'

definePageMeta({ layout: 'app', auth: 'user' })
useHead({ title: 'Discover pods · Junto' })
</script>

<template>
  <div>
    <h1 class="mb-6 font-heading text-2xl font-semibold">
      Discover pods
    </h1>
    <PodList :query="api.pods.listActivePods" empty-message="There are no active pods yet." to-about />
  </div>
</template>
