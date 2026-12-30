<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { api } from '#convex/api'

// Writes a comment on a post. A slim bar until it is clicked
const props = defineProps<{ podId: string, postId: Id<'posts'> }>()
const emit = defineEmits<{ posted: [] }>()
// Markdown
const text = defineModel<string>({ required: true })

const { track } = useAnalytics()
const { mutate: createComment, error, isPending } = useConvexMutation(api.comments.createComment)

const open = ref(text.value !== '')
// Not when it starts open, with text from before the dialog was closed
const clicked = ref(false)
const bar = useTemplateRef('bar')

function expand() {
  clicked.value = true
  open.value = true
}

async function collapse() {
  text.value = ''
  open.value = false
  await nextTick()
  bar.value?.$el.focus()
}

async function submit() {
  try {
    await createComment({ postId: props.postId, text: text.value })
  } catch {
    // `error` is set
    return
  }
  track('comment_created')
  // The list of comments updates by itself
  await collapse()
  emit('posted')
}
</script>

<template>
  <WriteBar v-if="!open" ref="bar" @click="expand">
    Write a comment
  </WriteBar>
  <PodCommentForm
    v-else
    v-model="text"
    :pod-id="podId"
    submit-label="Submit"
    :autofocus="clicked"
    :pending="isPending"
    :error="error"
    error-message="Could not post this comment. Please try again."
    @submit="submit"
    @cancel="collapse"
  />
</template>
