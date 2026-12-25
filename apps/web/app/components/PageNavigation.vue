<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'

// Pages are numbered from 1
const props = defineProps<{
  page: number
  hasNext: boolean
  // While the page to go to is loading
  loading: boolean
}>()

// The page may be past the last one
const emit = defineEmits<{ go: [page: number] }>()

const label = useTemplateRef('label')
const editing = ref(false)
const input = ref('')

function edit() {
  input.value = String(props.page)
  editing.value = true
}

// Also runs when the input loses focus, as the number keyboard of some phones has no Enter key
function apply() {
  // Closing the input makes it lose focus too
  if (!editing.value) return
  editing.value = false
  const text = input.value.trim()
  if (!/^\d+$/.test(text)) return
  const page = Math.max(1, Number(text))
  if (page !== props.page) emit('go', page)
}

async function returnFocus() {
  await nextTick()
  label.value?.focus()
}

function submit() {
  apply()
  returnFocus()
}

function cancel() {
  editing.value = false
  returnFocus()
}

function focusInput(el: HTMLInputElement) {
  el.focus()
  el.select()
}
</script>

<template>
  <nav aria-label="Pages" class="flex items-center justify-between gap-4">
    <Button variant="outline" :disabled="page === 1" @click="emit('go', page - 1)">
      <ChevronLeftIcon />
      Previous
    </Button>
    <form v-if="editing" novalidate @submit.prevent="submit">
      <Input
        v-model="input"
        inputmode="numeric"
        autocomplete="off"
        aria-label="Go to page"
        class="w-16 text-center"
        @vue:mounted="({ el }) => focusInput(el as HTMLInputElement)"
        @blur="apply"
        @keydown.esc="cancel"
      />
    </form>
    <button
      v-else
      ref="label"
      type="button"
      title="Go to a page"
      class="flex h-9 items-center gap-2 rounded-md px-3 text-sm text-muted-foreground outline-none hover:bg-foreground/5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      @click="edit"
    >
      <Spinner v-if="loading" />
      <span aria-live="polite">Page {{ page }}</span>
    </button>
    <Button variant="outline" :disabled="!hasNext" @click="emit('go', page + 1)">
      Next
      <ChevronRightIcon />
    </Button>
  </nav>
</template>
