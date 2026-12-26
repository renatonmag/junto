<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

definePageMeta({ layout: 'app', auth: 'user' })
useHead({ title: 'Drafts · Junto' })

const { data: drafts, status, error, isDone, isLoadingMore, loadMore } = prefetchOnServer(useConvexPaginatedQuery(api.pods.listDrafts, {}, { numItems: 50, auth: 'required' }))
</script>

<template>
  <div>
    <h1 class="mb-6 font-heading text-2xl font-semibold">
      Drafts
    </h1>
    <FormAlert v-if="error" type="error" message="Could not load your drafts. Please reload the page." />
    <Spinner v-else-if="status !== 'success'" />
    <p v-else-if="!drafts.length" class="text-sm text-muted-foreground">
      You have no drafts.
    </p>
    <template v-else>
      <ul class="-mx-3 grid gap-1">
        <PodDraftItem v-for="draft in drafts" :key="draft._id" :pod-id="draft._id" :title="draft.title.trim() || 'Untitled'" />
      </ul>
      <Button v-if="!isDone" variant="outline" class="mt-4" :disabled="isLoadingMore" @click="loadMore()">
        <Spinner v-if="isLoadingMore" />
        Load more
      </Button>
    </template>
  </div>
</template>
