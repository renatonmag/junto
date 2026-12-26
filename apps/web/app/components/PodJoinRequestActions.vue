<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { XIcon } from '@lucide/vue'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

// The answers to someone who asked to join a pod. Nobody can be accepted while it's full
const props = defineProps<{
  requestId: Id<'podJoinRequests'>
  name: string
  full: boolean
  // Writes "Decline" out, for a dialog where an X would look like the one that closes it
  wide?: boolean
}>()

const { mutate: acceptJoinRequest, error: acceptError, isPending: isAccepting } = useConvexMutation(api.podJoinRequests.acceptJoinRequest)
const { mutate: declineJoinRequest, error: declineError, isPending: isDeclining } = useConvexMutation(api.podJoinRequests.declineJoinRequest)
const pending = computed(() => isAccepting.value || isDeclining.value)

// The list updates by itself, which removes these buttons. The errors are set when this fails
function accept() {
  acceptJoinRequest({ requestId: props.requestId }).catch(() => {})
}
function decline() {
  declineJoinRequest({ requestId: props.requestId }).catch(() => {})
}
</script>

<template>
  <div class="flex gap-1">
    <Button type="button" size="sm" :disabled="full || pending" :aria-label="`Accept ${name}`" @click="accept">
      <Spinner v-if="isAccepting" />
      Accept
    </Button>
    <Button type="button" variant="outline" :size="wide ? 'sm' : 'icon-sm'" :disabled="pending" :aria-label="`Decline ${name}`" :title="wide ? undefined : 'Decline'" @click="decline">
      <Spinner v-if="isDeclining" />
      <XIcon v-else-if="!wide" aria-hidden="true" />
      <template v-if="wide">
        Decline
      </template>
    </Button>
  </div>
  <!-- When the pod just filled up, the list already says so -->
  <FormAlert v-if="declineError || (acceptError && !full)" type="error" message="Could not answer this request. Please try again." class="basis-full" />
</template>
