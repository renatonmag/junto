<script setup lang="ts">
import { api } from '#convex/api'
import { Dialog, DialogTrigger } from '@/components/ui/dialog'

const props = defineProps<{ podId: string, podTitle: string }>()

const { track } = useAnalytics()
const { mutate: createPost, error, isPending } = useConvexMutation(api.posts.createPost)
const open = ref(false)

// Kept here, so closing the dialog by accident doesn't lose the text. Cancel clears it
const title = ref('')
const text = ref('')

function clear() {
  title.value = ''
  text.value = ''
}

async function post() {
  try {
    await createPost({ podId: props.podId, title: title.value, text: text.value })
  } catch {
    // `error` is set
    return
  }
  track('post_created')
  // The list of posts updates by itself
  open.value = false
  clear()
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <WriteBar>
        Write something
      </WriteBar>
    </DialogTrigger>
    <PodPostForm
      v-model:title="title"
      v-model:text="text"
      action="posting in"
      :pod-id="podId"
      :pod-title="podTitle"
      submit-label="Post"
      :pending="isPending"
      :error="error"
      error-message="Could not publish this post. Please try again."
      @submit="post"
      @cancel="clear"
    />
  </Dialog>
</template>
