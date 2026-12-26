<script setup lang="ts">
import { LogOutIcon } from '@lucide/vue'
import { api } from '#convex/api'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

// For everyone in the pod except its owner, who can't leave it
const props = defineProps<{ podId: string, podTitle: string }>()

const { mutate: leavePod, error, isPending } = useConvexMutation(api.podSettings.leavePod)

// The pod's page then goes to its about page by itself, which also removes this dialog. `error` is set when it fails
function confirmLeave() {
  leavePod({ podId: props.podId }).catch(() => {})
}
</script>

<template>
  <div class="grid justify-items-start gap-3">
    <div class="grid gap-1">
      <h3 class="font-medium">
        Leave pod
      </h3>
      <p class="text-muted-foreground">
        Your posts will stay, and you can ask to join again.
      </p>
    </div>
    <AlertDialog>
      <AlertDialogTrigger as-child>
        <Button type="button" variant="destructive">
          <LogOutIcon aria-hidden="true" />
          Leave Pod
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent :inert="isPending">
        <AlertDialogHeader>
          <AlertDialogTitle>Leave this pod?</AlertDialogTitle>
          <AlertDialogDescription class="wrap-anywhere">
            You will no longer be in “{{ podTitle }}”. Your posts will stay, and you can ask to join again.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FormAlert v-if="error" type="error" message="Could not leave this pod. Please try again." />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <!-- Not an AlertDialogAction, which would close the dialog before they are out of the pod -->
          <Button type="button" variant="destructive" :disabled="isPending" @click="confirmLeave">
            <Spinner v-if="isPending" />
            Leave
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
