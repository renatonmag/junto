<script setup lang="ts">
import { EllipsisIcon, Trash2Icon } from '@lucide/vue'
import { api } from '#convex/api'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

const props = defineProps<{ podId: string, title: string }>()

const confirming = ref(false)
const { mutate: deleteDraft, error, isPending } = useConvexMutation(api.pods.deleteDraft)

// The list updates by itself, which removes this item. `error` is set when this fails
function confirmDelete() {
  deleteDraft({ podId: props.podId }).catch(() => {})
}
</script>

<template>
  <li>
    <div class="flex items-center gap-1 rounded-md pr-1 hover:bg-foreground/5" :class="isPending && 'opacity-50'">
      <NuxtLink :to="`/pods/create/${podId}`" class="min-w-0 flex-1 truncate rounded-md px-3 py-2 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        {{ title }}
      </NuxtLink>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="icon-sm" :aria-label="`Actions for ${title}`" :disabled="isPending">
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="min-w-40">
          <DropdownMenuItem variant="destructive" @select="confirming = true">
            <Trash2Icon />
            Delete draft
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <FormAlert v-if="error" type="error" message="Could not delete this draft. Please try again." />

    <AlertDialog v-model:open="confirming">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
          <AlertDialogDescription class="wrap-anywhere">
            “{{ title }}” will be permanently deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" @click="confirmDelete">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </li>
</template>
