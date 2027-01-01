<script setup lang="ts">
import { LinkIcon, QrCodeIcon, Share2Icon } from '@lucide/vue'
import { useShare } from '@vueuse/core'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

// The pod's link that anyone can use while there is room. Its owner and moderators share it
const props = defineProps<{ podId: string, podTitle: string }>()

const { data: code, error } = useConvexQuery(api.podInvites.getReusableInvite, { podId: props.podId }, { auth: 'required' })
const { mutate: createInvite, error: createError, isPending: isCreating } = useConvexMutation(api.podInvites.createReusableInvite)
const { mutate: deleteInvite, error: deleteError, isPending: isDeleting } = useConvexMutation(api.podInvites.deleteReusableInvite)
const { track } = useAnalytics()
const { share, isSupported: canShare } = useShare()

const link = computed(() => code.value
  ? `${window.location.origin}/pods/${props.podId}?invite=${code.value}`
  : '')

const showQrCode = ref(false)
const confirming = ref(false)

// The query updates by itself. The errors are set when these fail
function create() {
  createInvite({ podId: props.podId }).catch(() => {})
}

async function turnOff() {
  try {
    await deleteInvite({ podId: props.podId })
  } catch {
    return
  }
  confirming.value = false
  showQrCode.value = false
}

async function shareLink() {
  try {
    await share({ title: props.podTitle, text: `Join “${props.podTitle}” on Juntô`, url: link.value })
  } catch {
    // They closed the menu. The link can still be copied
    return
  }
  track('invite_link_shared')
}
</script>

<template>
  <div class="grid min-w-0 gap-3">
    <FormAlert v-if="error" type="error" message="Could not load the invite link. Please try again." />
    <Spinner v-else-if="code === undefined" />
    <template v-else-if="link">
      <CopyLink :link="link" label="Invite link" @copied="track('invite_link_copied', { reusable: true })" />
      <div v-if="confirming" class="grid gap-3 rounded-md border p-3">
        <p class="text-sm">
          Turn off this link? It stops working for everyone who has it, including its QR code.
        </p>
        <div class="flex flex-wrap gap-2">
          <Button type="button" variant="destructive" :disabled="isDeleting" @click="turnOff">
            <Spinner v-if="isDeleting" />
            Turn off
          </Button>
          <Button type="button" variant="ghost" :disabled="isDeleting" @click="confirming = false">
            Cancel
          </Button>
        </div>
        <FormAlert v-if="deleteError" type="error" message="Could not turn off the link. Please try again." />
      </div>
      <div v-else class="flex flex-wrap gap-2">
        <Button v-if="canShare" type="button" variant="outline" @click="shareLink">
          <Share2Icon aria-hidden="true" />
          Share
        </Button>
        <Button type="button" variant="outline" :aria-expanded="showQrCode" @click="showQrCode = !showQrCode">
          <QrCodeIcon aria-hidden="true" />
          QR code
        </Button>
        <Button type="button" variant="ghost" @click="confirming = true">
          Turn off link
        </Button>
      </div>
      <QrCode v-if="showQrCode" :text="link" label="QR code of the invite link" class="w-48 justify-self-center" />
    </template>
    <template v-else>
      <Button type="button" class="justify-self-start" :disabled="isCreating" @click="create">
        <Spinner v-if="isCreating" />
        <LinkIcon v-else aria-hidden="true" />
        Create link
      </Button>
      <FormAlert v-if="createError" type="error" message="Could not create an invite link. Please try again." />
    </template>
  </div>
</template>
