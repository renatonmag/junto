<script setup lang="ts">
import type { CmdKey } from '@milkdown/core'
import { commandsCtx, defaultValueCtx, Editor, editorViewCtx, editorViewOptionsCtx, rootCtx } from '@milkdown/core'
import { listenerConfigCtx, listenerCtx } from '@milkdown/plugin-listener'
import { uploadConfig } from '@milkdown/plugin-upload'
import {
  imageSchema,
  insertImageCommand,
  removeLinkCommand,
  setLinkCommand,
  toggleBulletListCommand,
  toggleEmphasisCommand,
  toggleOrderedListCommand,
  toggleStrongCommand
} from '@milkdown/preset-commonmark'
import { getGfmFormat, toggleStrikethroughCommand } from '@milkdown/preset-gfm'
import { BoldIcon, ImageIcon, ItalicIcon, LinkIcon, ListIcon, ListOrderedIcon, StrikethroughIcon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { markdownClass, markdownEditorPlugins } from '@/lib/markdown-editor'
import { POD_IMAGE_TYPES } from '~~/convex/podRules'
import '@milkdown/prose/view/style/prosemirror.css'

const props = withDefaults(defineProps<{
  label: string
  placeholder: string
  // The pod or draft that uploaded images belong to. Without it, images can't be added
  podId?: string
  // `dialog` and `comment` start small, scroll when the text gets long, and have no background of their own
  size?: 'page' | 'dialog' | 'comment'
  // Puts the cursor in the text once the editor is ready
  autofocus?: boolean
  required?: boolean
}>(), { size: 'page' })

const minHeight = { page: 'min-h-120', dialog: 'min-h-40', comment: 'min-h-20' }
const container = { page: '', dialog: 'max-h-[45svh] overflow-y-auto', comment: 'max-h-[25svh] overflow-y-auto' }

// Read once, when the editor is created. Later changes from outside are ignored
const markdown = defineModel<string>({ required: true })
// Whether an image is still being uploaded, and so isn't in the text yet
const isUploading = defineModel<boolean>('uploading')

const root = useTemplateRef('root')
const fileInput = useTemplateRef('fileInput')
const editor = shallowRef<Editor>()
const active = ref({ bold: false, italic: false, strike: false, list: null as string | null, link: '' })
const { upload, uploading, error: uploadError } = useImageUpload(props.podId ?? '')
watch(uploading, (value) => { isUploading.value = value })

let destroyed = false

onMounted(async () => {
  const instance = Editor.make()
    .config((ctx) => {
      ctx.set(rootCtx, root.value)
      ctx.set(defaultValueCtx, markdown.value)
      ctx.set(editorViewOptionsCtx, {
        attributes: {
          'role': 'textbox',
          'aria-multiline': 'true',
          'aria-label': props.label,
          'aria-required': String(props.required),
          'aria-placeholder': props.placeholder,
          'class': `${minHeight[props.size]} px-3 py-2 outline-none`
        }
      })
      // Report every change at once; useAutosave does the debouncing
      ctx.set(listenerConfigCtx, { debounce: 0 })
      ctx.get(listenerCtx)
        .markdownUpdated((_, value) => { markdown.value = value })
        .stateUpdated((ctx, state) => {
          const { strong, emphasis, strikethrough, list, link } = getGfmFormat(ctx, state)
          active.value = {
            bold: strong,
            italic: emphasis,
            strike: strikethrough,
            list,
            link: link?.href ?? ''
          }
        })
      // Pasted and dropped files
      ctx.update(uploadConfig.key, config => ({
        ...config,
        uploader: async (files, _schema, ctx) => {
          if (!props.podId) return []
          const images = await Promise.all(Array.from(files, async (file) => {
            const src = await upload(file)
            return src ? [imageSchema.type(ctx).create({ src, alt: file.name })] : []
          }))
          return images.flat()
        }
      }))
    })
    .use(markdownEditorPlugins)

  await instance.create()
  if (destroyed) await instance.destroy()
  else {
    editor.value = instance
    if (props.autofocus) focus()
  }
})

onBeforeUnmount(() => {
  destroyed = true
  isUploading.value = false
  editor.value?.destroy()
  editor.value = undefined
})

function focus() {
  editor.value?.action(ctx => ctx.get(editorViewCtx).focus())
}
defineExpose({ focus })

/** Runs an editor command. Returns false if it could not be applied. */
function run<T>(command: { key: CmdKey<T> }, payload?: T) {
  return editor.value?.action((ctx) => {
    const done = ctx.get(commandsCtx).call(command.key, payload)
    if (done) ctx.get(editorViewCtx).focus()
    return done
  }) ?? false
}

async function insertImage(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  // Lets the same file be chosen again
  input.value = ''
  if (!file) return
  const src = await upload(file)
  if (src) run(insertImageCommand, { src, alt: file.name })
}

const linkOpen = ref(false)
const linkUrl = ref('')
const linkInvalid = ref(false)

function toggleLinkForm() {
  linkOpen.value = !linkOpen.value
  linkUrl.value = active.value.link
  linkInvalid.value = false
}

function closeLinkForm() {
  linkOpen.value = false
  focus()
}

function applyLink() {
  const url = linkUrl.value.trim()
  const href = /^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`
  // The command itself rejects unsafe links, such as javascript:
  if (URL.canParse(href) && run(setLinkCommand, { href })) linkOpen.value = false
  else linkInvalid.value = true
}

function removeLink() {
  run(removeLinkCommand)
  linkOpen.value = false
}
</script>

<template>
  <div class="grid gap-2">
    <div class="rounded-md" :class="size === 'page' && 'bg-muted/50 dark:bg-input/30'">
      <!-- Preventing mousedown keeps the focus and the selection in the text -->
      <div role="group" aria-label="Formatting" class="flex justify-center gap-1 border-b border-input p-1" @mousedown.prevent>
        <Button type="button" variant="ghost" size="icon-sm" class="aria-pressed:bg-foreground/10" aria-label="Bold" title="Bold" :aria-pressed="active.bold" :disabled="!editor" @click="run(toggleStrongCommand)">
          <BoldIcon />
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" class="aria-pressed:bg-foreground/10" aria-label="Italic" title="Italic" :aria-pressed="active.italic" :disabled="!editor" @click="run(toggleEmphasisCommand)">
          <ItalicIcon />
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" class="aria-pressed:bg-foreground/10" aria-label="Strikethrough" title="Strikethrough" :aria-pressed="active.strike" :disabled="!editor" @click="run(toggleStrikethroughCommand)">
          <StrikethroughIcon />
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" class="aria-pressed:bg-foreground/10" aria-label="Bulleted list" title="Bulleted list" :aria-pressed="active.list === 'bullet'" :disabled="!editor" @click="run(toggleBulletListCommand)">
          <ListIcon />
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" class="aria-pressed:bg-foreground/10" aria-label="Numbered list" title="Numbered list" :aria-pressed="active.list === 'ordered'" :disabled="!editor" @click="run(toggleOrderedListCommand)">
          <ListOrderedIcon />
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" class="aria-pressed:bg-foreground/10" aria-label="Link" title="Link" :aria-pressed="!!active.link" :aria-expanded="linkOpen" :disabled="!editor" @click="toggleLinkForm">
          <LinkIcon />
        </Button>
        <Button v-if="podId" type="button" variant="ghost" size="icon-sm" aria-label="Image" title="Image" :disabled="!editor || uploading" @click="fileInput?.click()">
          <Spinner v-if="uploading" />
          <ImageIcon v-else />
        </Button>
        <input v-if="podId" ref="fileInput" type="file" :accept="POD_IMAGE_TYPES.join()" class="hidden" @change="insertImage">
      </div>
      <!-- .stop: Escape closes only this form, not a dialog the editor is in -->
      <form v-if="linkOpen" novalidate class="flex gap-2 border-b border-input p-2" @submit.prevent="applyLink" @keydown.esc.stop="closeLinkForm">
        <Input v-model="linkUrl" type="url" aria-label="Link address" placeholder="https://example.com" :aria-invalid="linkInvalid" @vue:mounted="({ el }) => el?.focus()" />
        <Button type="submit">
          Apply
        </Button>
        <Button v-if="active.link" type="button" variant="outline" @click="removeLink">
          Remove
        </Button>
      </form>
      <div class="relative" :class="container[size]">
        <!-- Same padding as the text, so it sits where the first line starts -->
        <p v-if="!markdown.trim()" aria-hidden="true" class="pointer-events-none absolute px-3 py-2 text-muted-foreground">
          {{ placeholder }}
          <RequiredMark v-if="required" />
        </p>
        <div ref="root" :class="markdownClass" />
      </div>
    </div>
    <FormAlert v-if="uploadError" type="error" :message="uploadError" />
  </div>
</template>
