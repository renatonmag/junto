<script setup lang="ts">
import { api } from '#convex/api'
import { Dialog, DialogTrigger } from '@/components/ui/dialog'

const props = defineProps<{ podId: string, podTitle: string }>()

const { user } = useUserSession()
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
    <DialogTrigger class="flex w-full items-center gap-3 rounded-xl bg-card px-4 py-2 text-left text-muted-foreground shadow-xs ring-1 ring-foreground/10 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
      <UserAvatar v-if="user" :name="user.name" :image="user.image" aria-hidden="true" />
      Write something
    </DialogTrigger>
    <PodPostForm
      v-model:title="title"
      v-model:text="text"
      action="posting in"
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
