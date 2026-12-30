<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { EllipsisIcon, PencilIcon, Trash2Icon } from '@lucide/vue'
import { api } from '#convex/api'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{
  podId: string
  commentId: Id<'comments'>
  // Markdown
  text: string
  // Null when the account no longer exists
  author: { name: string, image: string | null, handle: string | null } | null
  createdAt: number
  // What the user can do with it
  canEdit: boolean
  canDelete: boolean
}>()

const { mutate: updateComment, error: updateError, isPending: isUpdating } = useConvexMutation(api.comments.updateComment)
const { mutate: deleteComment, error: deleteError, isPending: isDeleting } = useConvexMutation(api.comments.deleteComment)

const editing = ref(false)
const confirming = ref(false)
const newText = ref('')
const menuButton = useTemplateRef('menuButton')

function edit() {
  newText.value = props.text
  editing.value = true
}

async function stopEditing() {
  editing.value = false
  await nextTick()
  menuButton.value?.$el.focus()
}

// The closing menu would take the focus from the editor
function keepEditorFocus(event: Event) {
  if (editing.value) event.preventDefault()
}

async function save() {
  try {
    await updateComment({ commentId: props.commentId, text: newText.value })
  } catch {
    // `updateError` is set
    return
  }
  await stopEditing()
}

async function confirmDelete() {
  try {
    await deleteComment({ commentId: props.commentId })
  } catch {
    // `deleteError` is set
    return
  }
  // The list of comments updates by itself, which removes this one
  confirming.value = false
}
</script>

<template>
  <article class="grid min-w-0 gap-1.5">
    <div class="flex min-w-0 items-start justify-between gap-2">
      <PodPostAuthor :author="author" :created-at="createdAt" />
      <DropdownMenu v-if="canEdit || canDelete">
        <DropdownMenuTrigger as-child>
          <!-- transition-colors: a transition of its visibility would keep it from getting the focus back -->
          <Button ref="menuButton" variant="ghost" size="icon-sm" class="transition-colors" :class="editing && 'invisible'" :aria-label="`Actions for the comment by ${author?.name ?? 'Deleted user'}`">
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="min-w-40" @close-auto-focus="keepEditorFocus">
          <DropdownMenuItem v-if="canEdit" @select="edit">
            <PencilIcon />
            Edit comment
          </DropdownMenuItem>
          <DropdownMenuItem v-if="canDelete" variant="destructive" @select="confirming = true">
            <Trash2Icon />
            Delete comment
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <!-- The padding keeps its outline from being cut off where the comments scroll -->
    <div v-if="editing" class="min-w-0 p-px">
      <PodCommentForm
        v-model="newText"
        :pod-id="podId"
        submit-label="Save"
        autofocus
        :pending="isUpdating"
        :error="updateError"
        error-message="Could not save this comment. Please try again."
        @submit="save"
        @cancel="stopEditing"
      />
    </div>
    <!-- Lines up with the author's name -->
    <MarkdownView v-else :key="text" :markdown="text" class="min-w-0 pl-11" />

    <AlertDialog v-model:open="confirming">
      <AlertDialogContent :inert="isDeleting">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this comment?</AlertDialogTitle>
          <AlertDialogDescription>
            It will be permanently deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FormAlert v-if="deleteError" type="error" message="Could not delete this comment. Please try again." />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <!-- Not an AlertDialogAction, which would close the dialog before the comment is deleted -->
          <Button type="button" variant="destructive" :disabled="isDeleting" @click="confirmDelete">
            <Spinner v-if="isDeleting" />
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </article>
</template>
