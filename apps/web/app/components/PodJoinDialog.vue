<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { MAX_JOIN_MESSAGE_LENGTH } from '~~/convex/podRules'

// Asks to join a pod, with an optional message to those who can accept the request
const props = defineProps<{
  podId: string
  podTitle: string
  // Written by the pod's owner. Empty for none
  joinMessage: string
}>()
const open = defineModel<boolean>('open', { required: true })

const id = useId()
const message = ref('')
const { track } = useAnalytics()
const { mutate: joinPod, error, isPending } = useConvexMutation(api.pods.joinPod)

async function submit() {
  if (isPending.value) return
  try {
    await joinPod({ podId: props.podId, message: message.value })
  } catch {
    // `error` is set
    return
  }
  track('pod_join_requested')
  open.value = false
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-h-[calc(100svh-4rem)] overflow-y-auto" :inert="isPending">
      <DialogHeader>
        <DialogTitle class="pr-8 leading-normal wrap-anywhere">
          Ask to join {{ podTitle }}
        </DialogTitle>
        <DialogDescription>
          The pod's owner or a moderator reads your message before accepting you.
        </DialogDescription>
      </DialogHeader>
      <p v-if="joinMessage" class="min-w-0 rounded-md bg-muted p-3 whitespace-pre-line wrap-anywhere">
        {{ joinMessage }}
      </p>
      <form class="grid min-w-0 gap-6" @submit.prevent="submit">
        <Field>
          <FieldLabel :for="id">
            Your message (optional)
          </FieldLabel>
          <Textarea :id="id" v-model="message" name="message" :maxlength="MAX_JOIN_MESSAGE_LENGTH" class="min-h-24" />
        </Field>
        <FormAlert v-if="error" type="error" :message="isConvexError(error, 'POD_FULL') ? 'This pod is full now, so you can\'t ask to join.' : 'Could not send your request. Please try again.'" />
        <DialogFooter>
          <DialogClose as-child>
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" :disabled="isPending">
            <Spinner v-if="isPending" />
            Submit
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
