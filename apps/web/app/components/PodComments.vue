<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{ podId: string, postId: Id<'posts'> }>()

const { data: comments, status, error, isDone, isLoadingMore, loadMore } = useConvexPaginatedQuery(api.comments.listComments, { postId: props.postId }, { numItems: 20, auth: 'required' })
</script>

<template>
  <section class="grid min-w-0 gap-4" aria-label="Comments">
    <h3 class="font-heading text-base font-semibold">
      Comments
    </h3>
    <FormAlert v-if="error" type="error" message="Could not load the comments. Please reload the page." />
    <Spinner v-else-if="status !== 'success'" />
    <p v-else-if="!comments.length" class="text-sm text-muted-foreground">
      There are no comments yet.
    </p>
    <template v-else>
      <ul class="grid min-w-0 gap-5">
        <li v-for="comment in comments" :key="comment._id" class="min-w-0">
          <PodComment
            :pod-id="podId"
            :comment-id="comment._id"
            :text="comment.text"
            :author="comment.author"
            :created-at="comment._creationTime"
            :can-edit="comment.canEdit"
            :can-delete="comment.canDelete"
          />
        </li>
      </ul>
      <Button v-if="!isDone" variant="outline" class="justify-self-start" :disabled="isLoadingMore" @click="loadMore()">
        <Spinner v-if="isLoadingMore" />
        Load more
      </Button>
    </template>
  </section>
</template>
