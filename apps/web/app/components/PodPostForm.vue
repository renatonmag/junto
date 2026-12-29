<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { DialogClose, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { hasMarkdownContent, MAX_POST_TITLE_LENGTH } from '~~/convex/podRules'

// The content of a dialog to write or edit a post. Goes inside a Dialog
const props = defineProps<{
  // What the user is doing, between their name and the pod's title
  action: string
  podId: string
  podTitle: string
  submitLabel: string
  pending: boolean
  error: unknown
  // Shown when there is nothing more specific to say about the error
  errorMessage: string
}>()

const emit = defineEmits<{ submit: [], cancel: [] }>()

const title = defineModel<string>('title', { required: true })
const text = defineModel<string>('text', { required: true })

const { user } = useUserSession()

const uploading = ref(false)
const complete = computed(() => title.value.trim() !== '' && hasMarkdownContent(text.value))

const message = computed(() => isConvexError(props.error, 'TOO_LONG')
  ? 'This post is too long. Shorten the text.'
  : props.errorMessage)
</script>

<template>
  <!-- The title says it all, so there is no description to point to -->
  <DialogContent class="gap-4 sm:max-w-2xl" :inert="pending" :show-close-button="false" :aria-describedby="undefined">
    <div class="flex min-w-0 items-center gap-3">
      <UserAvatar v-if="user" :name="user.name" :image="user.image" aria-hidden="true" />
      <DialogTitle class="min-w-0 font-sans text-sm leading-normal font-normal wrap-break-word text-muted-foreground">
        <span class="font-semibold text-foreground">{{ user?.name }}</span>
        {{ action }}
        <span class="font-semibold text-foreground">{{ podTitle }}</span>
      </DialogTitle>
    </div>
    <input
      v-model="title"
      name="title"
      :maxlength="MAX_POST_TITLE_LENGTH"
      autocomplete="off"
      aria-label="Post title"
      placeholder="Title"
      class="w-full min-w-0 bg-transparent font-heading text-2xl font-semibold text-foreground outline-none placeholder:text-muted-foreground"
    >
    <MarkdownEditor v-model="text" v-model:uploading="uploading" class="min-w-0" label="Post text" placeholder="Write something..." size="dialog" :pod-id="podId" />
    <FormAlert v-if="error" type="error" :message="message" />
    <DialogFooter>
      <DialogClose as-child>
        <Button type="button" variant="ghost" @click="emit('cancel')">
          Cancel
        </Button>
      </DialogClose>
      <Button type="button" :disabled="!complete || uploading || pending" @click="emit('submit')">
        <Spinner v-if="pending" />
        {{ submitLabel }}
      </Button>
    </DialogFooter>
  </DialogContent>
</template>
