<script setup lang="ts">
import { api } from '#convex/api'

definePageMeta({ layout: 'app', auth: 'user' })
useHead({ title: 'My pods · Junto' })
</script>

<template>
  <div>
    <h1 class="mb-6 font-heading text-2xl font-semibold">
      My pods
    </h1>
    <PodList :query="api.pods.listMyPods" empty-message="You have no active pods." />
  </div>
</template>
