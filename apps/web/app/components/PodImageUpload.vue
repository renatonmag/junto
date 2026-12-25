<script setup lang="ts">
import { ImagePlusIcon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { POD_IMAGE_TYPES } from '~~/convex/podRules'

const props = defineProps<{ podId: string }>()

// The image's URL
const image = defineModel<string | null>({ required: true })
const uploading = defineModel<boolean>('uploading', { default: false })

const { upload, uploading: isUploading, error } = useImageUpload(props.podId)
watch(isUploading, (value) => { uploading.value = value }, { flush: 'sync' })

const fileInput = useTemplateRef('fileInput')
const uploadButton = useTemplateRef('uploadButton')
const dragging = ref(false)

async function setImage(file?: File) {
  if (!file || isUploading.value) return
  // The current image stays if this fails
  const url = await upload(file)
  if (url) image.value = url
}

function onFileChosen(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  // Lets the same file be chosen again
  input.value = ''
  setImage(file)
}

function onDrop(event: DragEvent) {
  dragging.value = false
  setImage(event.dataTransfer?.files[0])
}

async function removeImage() {
  image.value = null
  error.value = undefined
  // The Remove button is gone, so keep the keyboard focus nearby
  await nextTick()
  uploadButton.value?.focus()
}
</script>

<template>
  <div class="grid gap-2">
    <div
      class="relative aspect-video w-full overflow-hidden rounded-md"
      :class="{ 'ring-2 ring-ring': dragging }"
      @dragover.prevent="dragging = true"
      @dragleave="dragging = false"
      @drop.prevent="onDrop"
    >
      <template v-if="image">
        <img :src="image" alt="Pod image" class="size-full object-cover">
        <div class="absolute right-2 bottom-2 flex gap-2">
          <Button type="button" variant="secondary" size="sm" :disabled="isUploading" @click="fileInput?.click()">
            <Spinner v-if="isUploading" />
            Change image
          </Button>
          <Button type="button" variant="secondary" size="sm" :disabled="isUploading" @click="removeImage">
            Remove
          </Button>
        </div>
      </template>
      <button
        v-else
        ref="uploadButton"
        type="button"
        :disabled="isUploading"
        class="flex size-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-input bg-muted/50 text-sm text-muted-foreground outline-none hover:bg-muted focus-visible:border-ring dark:bg-input/30 dark:hover:bg-input/50"
        @click="fileInput?.click()"
      >
        <Spinner v-if="isUploading" class="size-6" />
        <ImagePlusIcon v-else class="size-6" />
        {{ isUploading ? 'Uploading…' : 'Upload a pod image' }}
      </button>
    </div>
    <input ref="fileInput" type="file" :accept="POD_IMAGE_TYPES.join()" class="hidden" @change="onFileChosen">
    <FormAlert v-if="error" type="error" :message="error" />
  </div>
</template>
