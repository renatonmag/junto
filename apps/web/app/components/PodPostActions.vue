<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { EllipsisIcon, PencilIcon, Trash2Icon } from '@lucide/vue'
import { api } from '#convex/api'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'

// The menu of a post, for its author and for those who moderate the pod
const props = defineProps<{
  podId: string
  postId: Id<'posts'>
  podTitle: string
  title: string
  // Markdown
  text: string
  canEdit: boolean
  canDelete: boolean
}>()

const { mutate: updatePost, error: updateError, isPending: isUpdating } = useConvexMutation(api.posts.updatePost)
const { mutate: deletePost, error: deleteError, isPending: isDeleting } = useConvexMutation(api.posts.deletePost)

const editing = ref(false)
const confirming = ref(false)

// Kept here, so closing the dialog by accident doesn't lose the changes. Cancel undoes them
const newTitle = ref(props.title)
const newText = ref(props.text)

function reset() {
  newTitle.value = props.title
  newText.value = props.text
}

// The post can also change in another tab
watch([() => props.title, () => props.text], () => {
  if (!editing.value) reset()
})

async function save() {
  try {
    await updatePost({ postId: props.postId, title: newTitle.value, text: newText.value })
  } catch {
    // `updateError` is set
    return
  }
  // As it was saved
  newTitle.value = newTitle.value.trim()
  editing.value = false
}

async function confirmDelete() {
  try {
    await deletePost({ postId: props.postId })
  } catch {
    // `deleteError` is set
    return
  }
  // The list of posts updates by itself, which removes this one
  confirming.value = false
}
</script>

<template>
  <div>
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button variant="ghost" size="icon-sm" :aria-label="`Actions for ${title}`">
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" class="min-w-40">
        <DropdownMenuItem v-if="canEdit" @select="editing = true">
          <PencilIcon />
          Edit post
        </DropdownMenuItem>
        <DropdownMenuItem v-if="canDelete" variant="destructive" @select="confirming = true">
          <Trash2Icon />
          Delete post
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>

    <Dialog v-model:open="editing">
      <PodPostForm
        v-model:title="newTitle"
        v-model:text="newText"
        action="editing a post in"
        :pod-id="podId"
        :pod-title="podTitle"
        submit-label="Save"
        :pending="isUpdating"
        :error="updateError"
        error-message="Could not save this post. Please try again."
        @submit="save"
        @cancel="reset"
      />
    </Dialog>

    <AlertDialog v-model:open="confirming">
      <AlertDialogContent :inert="isDeleting">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this post?</AlertDialogTitle>
          <AlertDialogDescription class="wrap-anywhere">
            “{{ title }}” will be permanently deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FormAlert v-if="deleteError" type="error" message="Could not delete this post. Please try again." />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <!-- Not an AlertDialogAction, which would close the dialog before the post is deleted -->
          <Button type="button" variant="destructive" :disabled="isDeleting" @click="confirmDelete">
            <Spinner v-if="isDeleting" />
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
