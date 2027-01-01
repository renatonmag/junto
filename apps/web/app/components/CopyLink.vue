<script setup lang="ts">
import { CheckIcon, CopyIcon } from '@lucide/vue'
import { useClipboard } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const props = defineProps<{ link: string, label: string }>()
const emit = defineEmits<{ copied: [] }>()

const { copy, copied } = useClipboard({ legacy: true })
const copyFailed = ref(false)
// Not the previous link
const copiedLink = ref('')
const showCopied = computed(() => copied.value && copiedLink.value === props.link)

async function copyLink() {
  copyFailed.value = false
  const value = props.link
  try {
    await copy(value)
    copiedLink.value = value
    emit('copied')
  } catch {
    copyFailed.value = true
  }
}
</script>

<template>
  <div class="grid min-w-0 gap-3">
    <div class="flex gap-2">
      <Input :model-value="link" readonly :aria-label="label" @focus="$event.target.select()" />
      <Button type="button" @click="copyLink">
        <CheckIcon v-if="showCopied" aria-hidden="true" />
        <CopyIcon v-else aria-hidden="true" />
        <span aria-live="polite">{{ showCopied ? 'Copied' : 'Copy link' }}</span>
      </Button>
    </div>
    <FormAlert v-if="copyFailed" type="error" message="Could not copy the link. Please select and copy it yourself." />
  </div>
</template>
