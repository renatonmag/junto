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
    <div class="grid gap-10">
      <section aria-labelledby="created-pods">
        <h2 id="created-pods" class="mb-4 font-heading text-lg font-semibold">
          Created by you
        </h2>
        <PodList :query="api.pods.listMyPods" empty-message="You have no active pods." editable />
      </section>
      <section aria-labelledby="joined-pods">
        <h2 id="joined-pods" class="mb-4 font-heading text-lg font-semibold">
          Joined
        </h2>
        <PodList :query="api.pods.listJoinedPods" empty-message="You haven't joined any pods yet." />
      </section>
    </div>
  </div>
</template>
