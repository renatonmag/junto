<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { hasMarkdownContent, MAX_POST_TITLE_LENGTH } from '~~/convex/podRules'

const props = defineProps<{ podId: string, podTitle: string }>()

const { user } = useUserSession()
const { mutate: createPost, error, isPending } = useConvexMutation(api.posts.createPost)
const open = ref(false)

// Kept here, so closing the dialog by accident doesn't lose the text. Cancel clears it
const title = ref('')
const text = ref('')

function clear() {
  title.value = ''
  text.value = ''
}

const complete = computed(() => title.value.trim() !== '' && hasMarkdownContent(text.value))

const errorMessage = computed(() => isConvexError(error.value, 'TOO_LONG')
  ? 'This post is too long. Shorten the text.'
  : 'Could not publish this post. Please try again.')

async function post() {
  try {
    await createPost({ podId: props.podId, title: title.value, text: text.value })
  } catch {
    // `error` is set
    return
  }
  // The list of posts updates by itself
  open.value = false
  clear()
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger class="flex w-full items-center gap-3 rounded-xl bg-card p-4 text-left text-muted-foreground shadow-xs ring-1 ring-foreground/10 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
      <UserAvatar v-if="user" :name="user.name" :image="user.image" aria-hidden="true" />
      Write something
    </DialogTrigger>
    <!-- The title says it all, so there is no description to point to -->
    <DialogContent class="gap-4 sm:max-w-2xl" :inert="isPending" :show-close-button="false" :aria-describedby="undefined">
      <div class="flex min-w-0 items-center gap-3">
        <UserAvatar v-if="user" :name="user.name" :image="user.image" aria-hidden="true" />
        <DialogTitle class="min-w-0 font-sans text-sm leading-normal font-normal wrap-break-word text-muted-foreground">
          <span class="font-semibold text-foreground">{{ user?.name }}</span>
          posting in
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
      <MarkdownEditor v-model="text" class="min-w-0" label="Post text" placeholder="Write something..." compact />
      <FormAlert v-if="error" type="error" :message="errorMessage" />
      <DialogFooter>
        <DialogClose as-child>
          <Button type="button" variant="ghost" @click="clear">
            Cancel
          </Button>
        </DialogClose>
        <Button type="button" :disabled="!complete || isPending" @click="post">
          <Spinner v-if="isPending" />
          Post
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
