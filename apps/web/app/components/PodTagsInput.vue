<script setup lang="ts">
import { XIcon } from '@lucide/vue'
import { useTimeoutFn } from '@vueuse/core'
import { api } from '#convex/api'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { exactMatchFirst, lastTagWord, normalizeText, splitTagWords } from '~~/convex/dictionaryRules'
import { MAX_TAG_LENGTH, MAX_TAGS, normalizeTag } from '~~/convex/podRules'

// `missing` shows that at least one tag is required
defineProps<{ missing?: boolean }>()
const tags = defineModel<string[]>({ required: true })

const id = useId()
const text = ref('')
const input = useTemplateRef('input')
const isFull = computed(() => tags.value.length >= MAX_TAGS)

/** Adds what was typed, or pasted with commas in between. */
function addTags(value: string) {
  const added = value.split(',').map(tag => normalizeTag(tag).slice(0, MAX_TAG_LENGTH).trim()).filter(tag => tag !== '')
  if (added.length) {
    const newTags = [...new Set([...tags.value, ...added])].slice(0, MAX_TAGS)
    tags.value = newTags
    lastAdded.value = added.filter(tag => newTags.includes(tag))
    stopChecking()
    checked.value = { text: lastAdded.value.join(' '), isTyping: false }
  }
  text.value = ''
}

// What was added last keeps its spelling note until something else is typed
const lastAdded = ref<string[]>([])

const checked = ref({ text: '', isTyping: false })
const { start: startChecking, stop: stopChecking } = useTimeoutFn(() => {
  checked.value = { text: text.value, isTyping: true }
}, 250, { immediate: false })

watch(text, (value) => {
  if (value.trim() === '') return stopChecking()
  lastAdded.value = []
  startChecking()
})

// This only helps with typing, so the field works as usual without it when it fails
const { data: check, error } = useConvexQuery(
  api.dictionary.checkText,
  () => checked.value.text.trim() ? checked.value : 'skip',
  { auth: 'required', keepPreviousData: true }
)

// The check is a bit behind the typing, so only use what still applies to the text
const unknownWords = computed(() => {
  if (error.value) return []
  const words = splitTagWords(text.value.trim() ? text.value : lastAdded.value.join(' '))
  return check.value?.unknownWords.filter(word => words.includes(word)) ?? []
})
const spellingNote = computed(() => {
  if (!unknownWords.value.length) return ''
  const words = new Intl.ListFormat('en').format(unknownWords.value.map(word => `“${word}”`))
  return `${words} ${unknownWords.value.length === 1 ? 'isn\'t' : 'aren\'t'} in the English or Portuguese dictionary. Check the spelling.`
})

// Closed until something is typed, and after picking a word, Escape or leaving the field
const isOpen = ref(false)
const highlighted = ref(-1)

/** The text with its last word completed. */
function complete(word: string) {
  return text.value.slice(0, text.value.length - lastTagWord(text.value).length) + word
}

const suggestions = computed(() => {
  const start = lastTagWord(text.value).normalize('NFC').toLowerCase()
  if (!isOpen.value || error.value || start === '') return []
  const matching = check.value?.suggestions.filter(({ word }) => normalizeText(word).startsWith(normalizeText(start))
    && normalizeTag(complete(word)).length <= MAX_TAG_LENGTH) ?? []
  return exactMatchFirst(matching, start)
})
watch(suggestions, () => { highlighted.value = -1 })

function onInput(event: Event) {
  const { selectionStart, value } = event.target as HTMLInputElement
  // Only the word at the end is completed
  isOpen.value = selectionStart === value.length
}

function pick(word: string) {
  text.value = complete(word)
  isOpen.value = false
}

function highlight(event: KeyboardEvent, step: 1 | -1) {
  if (!suggestions.value.length || event.isComposing) return
  event.preventDefault()
  // One more place than there are suggestions: the last one is the input itself, with none highlighted
  const places = suggestions.value.length + 1
  highlighted.value = (highlighted.value + 1 + step + places) % places - 1
}

function onEscape(event: KeyboardEvent) {
  if (!suggestions.value.length) return
  event.preventDefault()
  isOpen.value = false
}

function onBlur() {
  isOpen.value = false
  addTags(text.value)
}

watch(text, async (value) => {
  if (!value.includes(',')) return
  // The input ignores a second change in the same tick
  await nextTick()
  addTags(text.value)
}, { flush: 'post' })

function onEnter(event: KeyboardEvent) {
  // Enter also confirms a word in some keyboards, such as Japanese ones
  if (event.isComposing) return
  const suggestion = suggestions.value[highlighted.value]
  if (suggestion) pick(suggestion.word)
  else addTags(text.value)
}

function removeLast() {
  if (text.value === '' && tags.value.length) tags.value = tags.value.slice(0, -1)
}

async function remove(tag: string) {
  tags.value = tags.value.filter(other => other !== tag)
  lastAdded.value = lastAdded.value.filter(other => other !== tag)
  // The button that had the focus is gone, and the input may just have been enabled
  await nextTick()
  focus()
}

function focus() {
  input.value?.$el.focus()
}
defineExpose({ focus })
</script>

<template>
  <Field :data-invalid="missing">
    <div class="flex items-center gap-1.5">
      <FieldLabel :for="id" class="gap-1">
        Tags
        <RequiredMark />
      </FieldLabel>
      <FieldHelp :id="`${id}-description`" label="tags" :text="`One to ${MAX_TAGS} topics that help people find your pod, such as “board games”. Press Enter after each one.`" />
    </div>
    <ul v-if="tags.length" aria-label="Added tags" class="flex flex-wrap gap-1.5">
      <li v-for="tag in tags" :key="tag" class="flex min-w-0 items-center gap-1 rounded-md bg-secondary py-1 pr-1 pl-2 text-sm text-secondary-foreground">
        <span class="min-w-0 wrap-break-word">{{ tag }}</span>
        <button type="button" :aria-label="`Remove ${tag}`" class="rounded-sm p-0.5 outline-none hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50" @click="remove(tag)">
          <XIcon aria-hidden="true" class="size-3.5" />
        </button>
      </li>
    </ul>
    <div class="relative">
      <Input
        :id="id"
        ref="input"
        v-model="text"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="suggestions.length > 0"
        :aria-controls="`${id}-suggestions`"
        :aria-activedescendant="highlighted >= 0 ? `${id}-suggestion-${highlighted}` : undefined"
        autocomplete="off"
        enterkeyhint="enter"
        :placeholder="isFull ? `You have added all ${MAX_TAGS} tags` : 'Add a tag'"
        :disabled="isFull"
        aria-required="true"
        :aria-invalid="missing"
        :aria-describedby="missing ? `${id}-error ${id}-description` : `${id}-description`"
        @input="onInput"
        @keydown.enter.prevent="onEnter"
        @keydown.delete="removeLast"
        @keydown.down="highlight($event, 1)"
        @keydown.up="highlight($event, -1)"
        @keydown.esc="onEscape"
        @blur="onBlur"
      />
      <!-- mousedown.prevent: the input keeps the focus, as leaving it adds the tag -->
      <ul
        v-show="suggestions.length"
        :id="`${id}-suggestions`"
        role="listbox"
        aria-label="Suggestions"
        class="absolute inset-x-0 top-full z-30 mt-1 rounded-md bg-popover p-1 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10"
        @mousedown.prevent
      >
        <li
          v-for="(suggestion, index) in suggestions"
          :id="`${id}-suggestion-${index}`"
          :key="suggestion.word"
          role="option"
          :aria-selected="index === highlighted"
          class="flex cursor-default items-center justify-between gap-4 rounded-sm px-2 py-1.5 hover:bg-accent/50 aria-selected:bg-accent aria-selected:text-accent-foreground"
          @click="pick(suggestion.word)"
        >
          <span class="min-w-0 truncate">{{ suggestion.word }}</span>
          <span class="shrink-0 text-xs text-muted-foreground uppercase">{{ suggestion.languages.join(' · ') }}</span>
        </li>
      </ul>
    </div>
    <p role="status" class="text-sm text-muted-foreground empty:hidden">
      {{ spellingNote }}
    </p>
    <FieldError v-if="missing" :id="`${id}-error`">
      Add at least one tag.
    </FieldError>
  </Field>
</template>
