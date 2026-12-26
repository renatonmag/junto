<script setup lang="ts">
import { api } from '#convex/api'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

// For someone waiting to be let into the pod
const props = defineProps<{ podId: string, podTitle: string }>()

const { mutate: cancelJoinRequest, error, isPending } = useConvexMutation(api.podJoinRequests.cancelJoinRequest)

// The page's query then updates by itself, which removes this button and its dialog. `error` is set when it fails
function confirmCancel() {
  cancelJoinRequest({ podId: props.podId }).catch(() => {})
}
</script>

<template>
  <AlertDialog>
    <AlertDialogTrigger as-child>
      <Button type="button" variant="outline">
        Cancel Request
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent :inert="isPending">
      <AlertDialogHeader>
        <AlertDialogTitle>Cancel your request?</AlertDialogTitle>
        <AlertDialogDescription class="wrap-anywhere">
          You will no longer be waiting to join “{{ podTitle }}”.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <FormAlert v-if="error" type="error" message="Could not cancel your request. Please try again." />
      <AlertDialogFooter>
        <AlertDialogCancel>Keep Request</AlertDialogCancel>
        <!-- Not an AlertDialogAction, which would close the dialog before the request is cancelled -->
        <Button type="button" variant="destructive" :disabled="isPending" @click="confirmCancel">
          <Spinner v-if="isPending" />
          Cancel Request
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
