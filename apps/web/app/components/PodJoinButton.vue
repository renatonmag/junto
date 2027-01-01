<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { MAX_MAX_PARTICIPANTS } from '~~/convex/podRules'

const props = defineProps<{ podId: string, podTitle: string, joinMessage: string, inviteCode?: string, requested: boolean, participants: number, maxParticipants: number }>()

const { loggedIn } = useUserSession()
const route = useRoute()
const { track } = useAnalytics()
const { mutate: joinPod, error, isPending } = useConvexMutation(api.pods.joinPod)

const { data: invite, error: inviteError } = prefetchOnServer(useConvexQuery(
  api.podInvites.getInvite,
  () => props.inviteCode ? { podId: props.podId, code: props.inviteCode } : 'skip',
  { auth: 'required' }
))
const checkingInvite = computed(() => loggedIn.value && Boolean(props.inviteCode) && invite.value === undefined && !inviteError.value)

// An invite for one person makes room in a full pod
const full = computed(() => props.participants >= (invite.value && !invite.value.reusable ? MAX_MAX_PARTICIPANTS : props.maxParticipants))

// With an invite they join at once, if there is room. Everyone else waits to be let in
const waiting = computed(() => props.requested && (!invite.value || full.value))

const dialogOpen = ref(false)

// The page's query updates by itself, which removes or replaces this button
async function join() {
  // Nobody has to accept them with an invite, so there is nobody to write to
  if (!invite.value) {
    dialogOpen.value = true
    return
  }
  try {
    await joinPod({ podId: props.podId, inviteCode: props.inviteCode })
  } catch {
    // `error` is set
    return
  }
  track('pod_joined', { invited: true })
}
</script>

<template>
  <!-- Invites are only checked after logging in, so one may still make room in a full pod -->
  <Button v-if="!loggedIn && (inviteCode || !full)" as-child class="justify-self-start">
    <NuxtLink :to="{ path: '/login', query: { redirect: route.fullPath } }">
      Log in to join
    </NuxtLink>
  </Button>
  <div v-else-if="!loggedIn" class="flex flex-wrap items-center gap-2">
    <Button as-child>
      <NuxtLink :to="{ path: '/login', query: { redirect: '/pods/create' } }">
        Login
      </NuxtLink>
    </Button>
    <span class="text-sm text-muted-foreground">to create a pod</span>
  </div>
  <Spinner v-else-if="checkingInvite" />
  <div v-else class="grid justify-items-start gap-2">
    <template v-if="inviteCode">
      <p v-if="invite" class="text-sm text-muted-foreground">
        {{ invite.inviterName ? `${invite.inviterName} invited you to this pod.` : 'You were invited to this pod.' }}
      </p>
      <FormAlert v-else-if="inviteError" type="error" message="Could not check your invite link. Please reload the page." />
      <FormAlert v-else type="error" message="This invite link is no longer valid." />
    </template>
    <PodCancelRequestButton v-if="waiting" :pod-id="podId" :pod-title="podTitle" />
    <!-- Nobody can join a full pod, so offer to create one instead -->
    <Button v-else-if="full" as-child>
      <NuxtLink to="/pods/create">
        Create Pod
      </NuxtLink>
    </Button>
    <Button v-else type="button" :disabled="isPending" @click="join">
      <Spinner v-if="isPending" />
      Join Pod
    </Button>
    <p v-if="waiting" class="text-sm text-muted-foreground">
      You can join once the pod's owner or a moderator accepts your request.
    </p>
    <!-- When someone else took the last place, the button above changes to Create Pod -->
    <FormAlert v-if="error && !full && !waiting" type="error" message="Could not join this pod. Please try again." />
    <!-- Apart from the button, so it stays open when the pod fills up -->
    <PodJoinDialog v-model:open="dialogOpen" :pod-id="podId" :pod-title="podTitle" :join-message="joinMessage" />
  </div>
</template>
