<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { MAX_MAX_PARTICIPANTS } from '~~/convex/podRules'

const props = defineProps<{ podId: string, inviteCode?: string, participants: number, maxParticipants: number }>()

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

// An invite makes room in a full pod
const full = computed(() => props.participants >= (invite.value ? MAX_MAX_PARTICIPANTS : props.maxParticipants))

// The page's query updates by itself, which removes this button
async function join() {
  const invited = Boolean(invite.value)
  try {
    await joinPod({ podId: props.podId, inviteCode: props.inviteCode })
  } catch {
    // `error` is set
    return
  }
  track('pod_joined', { invited })
}
</script>

<template>
  <!-- Invites are only checked after logging in, so one may still make room in a full pod -->
  <Button v-if="!loggedIn && (inviteCode || !full)" as-child class="justify-self-start">
    <NuxtLink :to="{ path: '/login', query: { redirect: route.fullPath } }">
      Log in to join
    </NuxtLink>
  </Button>
  <Spinner v-else-if="checkingInvite" />
  <div v-else class="grid justify-items-start gap-2">
    <template v-if="inviteCode">
      <p v-if="invite" class="text-sm text-muted-foreground">
        {{ invite.inviterName ? `${invite.inviterName} invited you to this pod.` : 'You were invited to this pod.' }}
      </p>
      <FormAlert v-else-if="inviteError" type="error" message="Could not check your invite link. Please reload the page." />
      <FormAlert v-else type="error" message="This invite link is no longer valid." />
    </template>
    <Button type="button" :disabled="full || isPending" @click="join">
      <Spinner v-if="isPending" />
      {{ full ? 'Pod is full' : 'Join pod' }}
    </Button>
    <!-- When someone else took the last place, the button already says so -->
    <FormAlert v-if="error && !full" type="error" message="Could not join this pod. Please try again." />
  </div>
</template>
