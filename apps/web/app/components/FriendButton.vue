<script setup lang="ts">
import { ChevronDownIcon, ClockIcon, UserCheckIcon, UserMinusIcon, UserPlusIcon, XIcon } from '@lucide/vue'
import { api } from '#convex/api'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'

// What connects the user to the person on a profile, and what they can do about it. Empty on their own profile
const props = defineProps<{ handle: string, name: string }>()

const { data: connection, error: loadError } = prefetchOnServer(useConvexQuery(api.friends.getConnection, { handle: props.handle }, { auth: 'required' }))
const { mutate: sendRequest, error: sendError, isPending: isSending } = useConvexMutation(api.friends.sendRequest)
const { mutate: cancelRequest, error: cancelError, isPending: isCanceling } = useConvexMutation(api.friends.cancelRequest)
const { mutate: removeFriend, error: removeError, isPending: isRemoving } = useConvexMutation(api.friends.removeFriend)

const { track } = useAnalytics()

const isFriend = computed(() => connection.value === 'friends')

const confirming = ref(false)
// Whether the dialog removes a friend or cancels a request. Set when it opens, so its texts don't change while it closes
const removing = ref(false)
const isEnding = computed(() => isCanceling.value || isRemoving.value)
const endError = computed(() => removing.value ? removeError.value : cancelError.value)

// The other person can answer the request while the dialog is open, which changes what it would do
watch(connection, () => { confirming.value = false })

// The query updates by itself, which changes the button. `sendError` is set when this fails
async function befriend() {
  try {
    await sendRequest({ handle: props.handle })
  } catch {
    return
  }
  track('friend_request_sent')
}

function askToConfirm() {
  removing.value = isFriend.value
  confirming.value = true
}

async function confirmEnd() {
  try {
    await (removing.value ? removeFriend : cancelRequest)({ handle: props.handle })
  } catch {
    // `endError` is set
    return
  }
  confirming.value = false
}
</script>

<template>
  <FormAlert v-if="loadError" type="error" message="Could not load your connection. Please reload the page." />
  <div v-else-if="connection === 'none'" class="grid justify-items-start gap-2">
    <Button type="button" :disabled="isSending" @click="befriend">
      <Spinner v-if="isSending" />
      <UserPlusIcon v-else aria-hidden="true" />
      BeFriend
    </Button>
    <FormAlert v-if="sendError" type="error" message="Could not send the request. Please try again." />
  </div>
  <FriendRequestActions v-else-if="connection === 'received'" :handle="handle" :name="name" />
  <DropdownMenu v-else-if="connection === 'requested' || connection === 'friends'">
    <DropdownMenuTrigger as-child>
      <Button type="button" variant="outline">
        <UserCheckIcon v-if="isFriend" aria-hidden="true" />
        <ClockIcon v-else aria-hidden="true" />
        {{ isFriend ? 'Friends' : 'Request sent' }}
        <ChevronDownIcon aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="min-w-40">
      <DropdownMenuItem variant="destructive" @select="askToConfirm">
        <UserMinusIcon v-if="isFriend" />
        <XIcon v-else />
        {{ isFriend ? 'Remove friend' : 'Cancel request' }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  <AlertDialog v-model:open="confirming">
    <AlertDialogContent :inert="isEnding">
      <AlertDialogHeader>
        <AlertDialogTitle>{{ removing ? 'Remove this friend?' : 'Cancel this request?' }}</AlertDialogTitle>
        <AlertDialogDescription class="wrap-anywhere">
          {{ removing
            ? `You and ${name} will no longer be friends. To undo this, one of you has to send a new request.`
            : `${name} will no longer see your friend request. You can send another one later.` }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <FormAlert v-if="endError" type="error" :message="removing ? 'Could not remove this friend. Please try again.' : 'Could not cancel the request. Please try again.'" />
      <AlertDialogFooter>
        <!-- Not "Cancel", which could also mean canceling the request -->
        <AlertDialogCancel>{{ removing ? 'Keep friend' : 'Keep request' }}</AlertDialogCancel>
        <!-- Not an AlertDialogAction, which would close the dialog before this is done -->
        <Button type="button" variant="destructive" :disabled="isEnding" @click="confirmEnd">
          <Spinner v-if="isEnding" />
          {{ removing ? 'Remove friend' : 'Cancel request' }}
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
