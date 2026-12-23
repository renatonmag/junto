<script setup lang="ts">
import { defaultValueCtx, Editor, editorViewOptionsCtx, rootCtx } from '@milkdown/core'
import { linkAttr } from '@milkdown/preset-commonmark'
import { markdownClass, markdownEditorPlugins } from '@/lib/markdown-editor'
import '@milkdown/prose/view/style/prosemirror.css'

// Shows Markdown the way MarkdownEditor does, read-only. Read once; use a key to show other text
const props = defineProps<{ markdown: string }>()

const root = useTemplateRef('root')
const failed = ref(false)

let editor: Editor | undefined
let destroyed = false

onMounted(async () => {
  const instance = Editor.make()
    .config((ctx) => {
      ctx.set(rootCtx, root.value)
      ctx.set(defaultValueCtx, props.markdown)
      ctx.set(editorViewOptionsCtx, { editable: () => false })
      // Other people wrote these links. Milkdown itself blocks unsafe ones, such as javascript:
      ctx.set(linkAttr.key, () => ({ target: '_blank', rel: 'noopener noreferrer nofollow' }))
    })
    .use(markdownEditorPlugins)

  try {
    await instance.create()
  } catch {
    failed.value = true
    return
  }
  if (destroyed) await instance.destroy()
  else editor = instance
})

onBeforeUnmount(() => {
  destroyed = true
  editor?.destroy()
})
</script>

<template>
  <FormAlert v-if="failed" type="error" message="Could not show the description." />
  <div v-else ref="root" class="wrap-break-word" :class="markdownClass" />
</template>
