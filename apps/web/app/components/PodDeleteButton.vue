<script setup lang="ts">
import { Trash2Icon } from '@lucide/vue'
import { api } from '#convex/api'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{ podId: string, podTitle: string }>()

const { mutate: deletePod, error, isPending } = useConvexMutation(api.podSettings.deletePod)

async function confirmDelete() {
  try {
    await deletePod({ podId: props.podId })
  } catch {
    // `error` is set
    return
  }
  await navigateTo('/pods/mine', { replace: true })
}
</script>

<template>
  <div class="grid justify-items-start gap-3 border-t pt-6">
    <div class="grid gap-1">
      <h3 class="font-medium">
        Delete pod
      </h3>
      <p class="text-muted-foreground">
        Deletes this pod for everyone, with all of its posts.
      </p>
    </div>
    <AlertDialog>
      <AlertDialogTrigger as-child>
        <Button type="button" variant="destructive">
          <Trash2Icon aria-hidden="true" />
          Delete pod
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent :inert="isPending">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this pod?</AlertDialogTitle>
          <AlertDialogDescription class="wrap-anywhere">
            “{{ podTitle }}” and all of its posts will be permanently deleted, for every participant.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FormAlert v-if="error" type="error" message="Could not delete this pod. Please try again." />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <!-- Not an AlertDialogAction, which would close the dialog before the pod is deleted -->
          <Button type="button" variant="destructive" :disabled="isPending" @click="confirmDelete">
            <Spinner v-if="isPending" />
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
