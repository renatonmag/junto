<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{ podId: string, podTitle: string }>()

const { data: posts, status, error, isDone, isLoadingMore, loadMore } = prefetchOnServer(useConvexPaginatedQuery(api.posts.listPosts, { podId: props.podId }, { numItems: 20, auth: 'required' }))
</script>

<template>
  <FormAlert v-if="error" type="error" message="Could not load the posts. Please reload the page." />
  <Spinner v-else-if="status !== 'success'" />
  <p v-else-if="!posts.length" class="text-sm text-muted-foreground">
    There are no posts yet.
  </p>
  <div v-else class="min-w-0">
    <ul class="grid gap-4">
      <li v-for="post in posts" :key="post._id" class="min-w-0">
        <PodPost
          :pod-id="podId"
          :post-id="post._id"
          :pod-title="podTitle"
          :title="post.title"
          :text="post.text"
          :author="post.author"
          :created-at="post._creationTime"
          :can-edit="post.canEdit"
          :can-delete="post.canDelete"
        />
      </li>
    </ul>
    <Button v-if="!isDone" variant="outline" class="mt-6" :disabled="isLoadingMore" @click="loadMore()">
      <Spinner v-if="isLoadingMore" />
      Load more
    </Button>
  </div>
</template>
