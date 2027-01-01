<script setup lang="ts">
import { PlusIcon } from '@lucide/vue'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

// A link for one person. See PodReusableInvite for the one that anyone can use
const props = defineProps<{ podId: string }>()

const { data: code, error } = useConvexQuery(api.podInvites.getMyInvite, { podId: props.podId }, { auth: 'required' })
const { mutate: createInvite, error: createError, isPending } = useConvexMutation(api.podInvites.createInvite)
const { track } = useAnalytics()

// The query updates by itself. `createError` is set when this fails
function create() {
  createInvite({ podId: props.podId }).catch(() => {})
}

// The first time, and when someone uses the link that is showing
watch(code, (value) => {
  if (value === null) create()
}, { immediate: true })

const link = computed(() => code.value
  ? `${window.location.origin}/pods/${props.podId}?invite=${code.value}`
  : '')
</script>

<template>
  <div class="grid min-w-0 gap-3">
    <FormAlert v-if="error" type="error" message="Could not load the invite link. Please try again." />
    <template v-else>
      <CopyLink v-if="link" :link="link" label="Invite link for one person" @copied="track('invite_link_copied', { reusable: false })" />
      <Spinner v-else-if="!createError" />
      <Button type="button" variant="outline" class="justify-self-start" :disabled="code === undefined || isPending" @click="create">
        <PlusIcon aria-hidden="true" />
        New link
      </Button>
      <FormAlert v-if="createError" type="error" message="Could not create an invite link. Please try again." />
    </template>
  </div>
</template>
