<script setup lang="ts">
import { useObjectUrl } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import { checkImage } from '@/lib/profile-image'
import { POD_IMAGE_TYPES } from '~~/convex/podRules'

// `currentImage` is the URL of the saved picture
const props = defineProps<{ name: string, currentImage?: string | null, disabled?: boolean }>()

// A new picture, null to remove the current one, or undefined to keep it.
// Nothing is uploaded here
const newImage = defineModel<Blob | null>()

const newImageUrl = useObjectUrl(newImage)
const image = computed(() => newImage.value === undefined ? props.currentImage : newImageUrl.value)

// The chosen file, while the user adjusts it
const chosenFile = shallowRef<File>()
const chosenFileUrl = useObjectUrl(chosenFile)

const fileInput = useTemplateRef('fileInput')
const uploadButton = useTemplateRef('uploadButton')
const error = ref(false)

async function onFileChosen(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  // Lets the same file be chosen again
  input.value = ''
  if (!file) return
  error.value = false
  const url = URL.createObjectURL(file)
  try {
    await checkImage(url)
    chosenFile.value = file
  } catch {
    // The picture stays as it was
    error.value = true
  } finally {
    URL.revokeObjectURL(url)
  }
}

function applyImage(adjusted: Blob) {
  newImage.value = adjusted
  chosenFile.value = undefined
}

async function removeImage() {
  newImage.value = props.currentImage ? null : undefined
  error.value = false
  // The Remove button is gone, so keep the keyboard focus nearby
  await nextTick()
  uploadButton.value?.$el.focus()
}
</script>

<template>
  <div class="grid gap-2">
    <div class="flex items-center gap-4">
      <UserAvatar :name="name" :image="image" class="size-20 *:data-[slot=avatar-fallback]:text-2xl" aria-hidden="true" />
      <div class="flex flex-wrap gap-2">
        <Button ref="uploadButton" type="button" variant="outline" size="sm" :disabled="disabled" @click="fileInput?.click()">
          {{ image ? 'Change picture' : 'Upload picture' }}
        </Button>
        <Button v-if="image" type="button" variant="ghost" size="sm" aria-label="Remove picture" :disabled="disabled" @click="removeImage">
          Remove
        </Button>
      </div>
    </div>
    <input ref="fileInput" type="file" :accept="POD_IMAGE_TYPES.join()" class="hidden" aria-label="Profile picture" @change="onFileChosen">
    <FormAlert v-if="error" type="error" message="Could not read this image. Use a PNG, JPEG, GIF, WebP or AVIF file." />
    <!-- Lazy, so the cropper's code only loads when it's needed -->
    <LazyProfileImageCropper v-if="chosenFileUrl" :src="chosenFileUrl" @apply="applyImage" @cancel="chosenFile = undefined" />
  </div>
</template>
