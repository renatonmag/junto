<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

// The answers to a friend request that the user received
const props = defineProps<{ handle: string, name: string }>()

const { mutate: acceptRequest, error: acceptError, isPending: isAccepting } = useConvexMutation(api.friends.acceptRequest)
const { mutate: declineRequest, error: declineError, isPending: isDeclining } = useConvexMutation(api.friends.declineRequest)
const pending = computed(() => isAccepting.value || isDeclining.value)

// The queries update by themselves, which removes these buttons. The errors are set when this fails
function accept() {
  acceptRequest({ handle: props.handle }).catch(() => {})
}
function decline() {
  declineRequest({ handle: props.handle }).catch(() => {})
}
</script>

<template>
  <div class="grid gap-2">
    <div class="flex gap-2">
      <Button type="button" :disabled="pending" :aria-label="`Accept ${name}'s friend request`" @click="accept">
        <Spinner v-if="isAccepting" />
        Accept
      </Button>
      <Button type="button" variant="outline" :disabled="pending" :aria-label="`Decline ${name}'s friend request`" @click="decline">
        <Spinner v-if="isDeclining" />
        Decline
      </Button>
    </div>
    <FormAlert v-if="acceptError || declineError" type="error" message="Could not answer this request. Please try again." />
  </div>
</template>
