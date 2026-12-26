<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { api } from '#convex/api'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

// Takes a participant out of a pod. Only for those who can: see canRemove in podSettings.ts
const props = defineProps<{ memberId: Id<'podMembers'>, name: string }>()

const { mutate: removeMember, error, isPending } = useConvexMutation(api.podSettings.removeMember)

// The list of participants updates by itself, which also removes this dialog. `error` is set when it fails
function confirmRemove() {
  removeMember({ memberId: props.memberId }).catch(() => {})
}
</script>

<template>
  <AlertDialog>
    <AlertDialogTrigger as-child>
      <Button type="button" variant="destructive" size="sm" :aria-label="`Remove ${name}`">
        Remove
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent :inert="isPending">
      <AlertDialogHeader>
        <AlertDialogTitle>Remove this participant?</AlertDialogTitle>
        <AlertDialogDescription class="wrap-anywhere">
          {{ name }} will no longer be in this pod. Their posts will stay, and they can ask to join again.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <FormAlert v-if="error" type="error" message="Could not remove this participant. Please try again." />
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <!-- Not an AlertDialogAction, which would close the dialog before they are removed -->
        <Button type="button" variant="destructive" :disabled="isPending" @click="confirmRemove">
          <Spinner v-if="isPending" />
          Remove
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
