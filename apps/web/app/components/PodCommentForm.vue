<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { hasMarkdownContent } from '~~/convex/podRules'

// Writes or edits a comment
const props = defineProps<{
  podId: string
  submitLabel: string
  // Puts the cursor in the text
  autofocus: boolean
  pending: boolean
  error: unknown
  // Shown when there is nothing more specific to say about the error
  errorMessage: string
}>()

const emit = defineEmits<{ submit: [], cancel: [] }>()

// Markdown
const text = defineModel<string>({ required: true })

const uploading = ref(false)
const complete = computed(() => hasMarkdownContent(text.value))

const message = computed(() => isConvexError(props.error, 'TOO_LONG')
  ? 'This comment is too long. Shorten the text.'
  : props.errorMessage)
</script>

<template>
  <div class="grid min-w-0 gap-2 rounded-xl bg-card p-2 shadow-xs ring-1 ring-foreground/10 focus-within:ring-foreground/20" :inert="pending">
    <MarkdownEditor v-model="text" v-model:uploading="uploading" class="min-w-0" label="Comment" placeholder="Write a comment" size="comment" :autofocus="autofocus" :pod-id="podId" />
    <FormAlert v-if="error" type="error" :message="message" />
    <div class="flex justify-end gap-2">
      <Button type="button" variant="ghost" size="sm" @click="emit('cancel')">
        Cancel
      </Button>
      <Button type="button" size="sm" :disabled="!complete || uploading || pending" @click="emit('submit')">
        <Spinner v-if="pending" />
        {{ submitLabel }}
      </Button>
    </div>
  </div>
</template>
