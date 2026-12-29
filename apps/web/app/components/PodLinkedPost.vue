<script setup lang="ts">
import { api } from '#convex/api'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

// Opens the post that the page's URL points to, which may not be in the list yet
const props = defineProps<{ podId: string, postId: string }>()
const emit = defineEmits<{ close: [] }>()

const { data: post, error } = useConvexQuery(api.posts.getPost, { podId: props.podId, postId: props.postId }, { auth: 'required' })
</script>

<template>
  <Dialog v-if="post || post === null || error" :open="true" @update:open="emit('close')">
    <PodPostContent v-if="post" :pod-id="podId" :post-id="post._id" :title="post.title" :text="post.text" :author="post.author" :created-at="post._creationTime" />
    <DialogContent v-else>
      <DialogHeader>
        <DialogTitle>{{ error ? 'Could not load this post' : 'Post not found' }}</DialogTitle>
        <DialogDescription>
          {{ error ? 'Please reload the page to try again.' : 'It may have been deleted.' }}
        </DialogDescription>
      </DialogHeader>
    </DialogContent>
  </Dialog>
</template>
