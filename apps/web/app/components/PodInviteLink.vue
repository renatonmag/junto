<script setup lang="ts">
import { CheckIcon, CopyIcon, PlusIcon } from '@lucide/vue'
import { useClipboard } from '@vueuse/core'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{ podId: string }>()

const { data: code, error } = useConvexQuery(api.podInvites.getMyInvite, { podId: props.podId }, { auth: 'required' })
const { mutate: createInvite, error: createError, isPending } = useConvexMutation(api.podInvites.createInvite)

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

const { track } = useAnalytics()
const { copy, copied } = useClipboard({ legacy: true })
const copyFailed = ref(false)
// Not the previous link
const copiedLink = ref('')

async function copyLink() {
  copyFailed.value = false
  const value = link.value
  try {
    await copy(value)
    copiedLink.value = value
    track('invite_link_copied')
  } catch {
    copyFailed.value = true
  }
}
const showCopied = computed(() => copied.value && copiedLink.value === link.value)
</script>

<template>
  <div class="grid min-w-0 gap-3">
    <FormAlert v-if="error" type="error" message="Could not load the invite link. Please try again." />
    <template v-else>
      <div v-if="link" class="flex gap-2">
        <Input :model-value="link" readonly aria-label="Invite link" @focus="$event.target.select()" />
        <Button type="button" @click="copyLink">
          <CheckIcon v-if="showCopied" aria-hidden="true" />
          <CopyIcon v-else aria-hidden="true" />
          <span aria-live="polite">{{ showCopied ? 'Copied' : 'Copy link' }}</span>
        </Button>
      </div>
      <Spinner v-else-if="!createError" />
      <Button type="button" variant="outline" class="justify-self-start" :disabled="code === undefined || isPending" @click="create">
        <PlusIcon aria-hidden="true" />
        New link
      </Button>
      <FormAlert v-if="createError" type="error" message="Could not create an invite link. Please try again." />
      <FormAlert v-if="copyFailed" type="error" message="Could not copy the link. Please select and copy it yourself." />
    </template>
  </div>
</template>
