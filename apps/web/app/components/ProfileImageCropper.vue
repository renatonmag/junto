<script setup lang="ts">
import type { CropperResult, ImageSize } from 'vue-advanced-cropper'
import { ZoomInIcon, ZoomOutIcon } from '@lucide/vue'
import { CircleStencil, Cropper } from 'vue-advanced-cropper'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toImageFile } from '@/lib/profile-image'
import 'vue-advanced-cropper/dist/style.css'

// A dialog to zoom and move a picture inside the circle it is shown in
defineProps<{ src: string }>()
const emit = defineEmits<{ apply: [image: Blob], cancel: [] }>()

// In pixels. Sharp on dense screens at every size the app shows
const MAX_RESULT_SIZE = 512
// Compared to the picture filling the circle
const MAX_ZOOM = 5
// Between the circle and the edge of the cropper, in pixels
const CIRCLE_MARGIN = 16
// How far an arrow key moves the picture, compared to the circle
const KEY_STEP = 0.05

// Fixed, with an outline of the circle instead of the default square
const stencilProps = {
  handlers: {},
  lines: {},
  movable: false,
  resizable: false,
  previewClass: 'after:absolute after:inset-0 after:rounded-full after:border-2 after:border-foreground/60'
}

const cropper = useTemplateRef('cropper')
const applying = ref(false)
const error = ref(false)

// The circle never changes on screen. Its size here is how much of the picture it
// covers, in the picture's pixels, so a larger size means a smaller picture
const size = ref(0)
const imageSize = ref<ImageSize>({ width: 0, height: 0 })

const largestSize = (image: ImageSize) => Math.hypot(image.width, image.height)
const smallestSize = (image: ImageSize) => Math.min(image.width, image.height) / MAX_ZOOM

/** Zooming out stops when the circle contains the whole picture, corners included. */
function positionRestrictions({ imageSize: image }: { imageSize: ImageSize }) {
  const marginX = (largestSize(image) - image.width) / 2
  const marginY = (largestSize(image) - image.height) / 2
  return { left: -marginX, top: -marginY, right: image.width + marginX, bottom: image.height + marginY }
}

function sizeRestrictions({ imageSize: image }: { imageSize: ImageSize }) {
  const minimum = smallestSize(image)
  const maximum = largestSize(image)
  return { minWidth: minimum, minHeight: minimum, maxWidth: maximum, maxHeight: maximum }
}

/** Starts with the picture filling the circle. */
function defaultSize({ imageSize: image }: { imageSize: ImageSize }) {
  const side = Math.min(image.width, image.height)
  return { width: side, height: side }
}

function circleSize({ boundaries }: { boundaries: ImageSize }) {
  const side = Math.min(boundaries.width, boundaries.height) - 2 * CIRCLE_MARGIN
  return { width: side, height: side }
}

function onChange({ coordinates, image }: CropperResult) {
  size.value = coordinates.width
  imageSize.value = image
}

// From 0 to 100. Logarithmic, so each step of the slider zooms by the same factor
const zoom = computed({
  get: () => {
    if (!size.value) return 0
    const largest = largestSize(imageSize.value)
    return 100 * Math.log(largest / size.value) / Math.log(largest / smallestSize(imageSize.value))
  },
  set: (value) => {
    if (!size.value) return
    const largest = largestSize(imageSize.value)
    const newSize = largest * (smallestSize(imageSize.value) / largest) ** (value / 100)
    cropper.value?.zoom(size.value / newSize)
  }
})

function move(x: number, y: number) {
  cropper.value?.move(x * size.value * KEY_STEP, y * size.value * KEY_STEP)
}

async function apply() {
  const canvas = cropper.value?.getResult().canvas
  if (!canvas || applying.value) return
  applying.value = true
  error.value = false
  try {
    emit('apply', await toImageFile(canvas))
  } catch {
    error.value = true
  } finally {
    applying.value = false
  }
}
</script>

<template>
  <Dialog :open="true" @update:open="emit('cancel')">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Adjust your picture</DialogTitle>
        <DialogDescription>Drag to move it, and zoom to fit it in the circle.</DialogDescription>
      </DialogHeader>
      <div
        role="group"
        tabindex="0"
        aria-label="Picture position. Use the arrow keys to move the picture."
        class="overflow-hidden rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        @keydown.left.prevent="move(1, 0)"
        @keydown.right.prevent="move(-1, 0)"
        @keydown.up.prevent="move(0, 1)"
        @keydown.down.prevent="move(0, -1)"
      >
        <!-- The browser already applies the photo's orientation -->
        <Cropper
          ref="cropper"
          class="h-72 cursor-move touch-none"
          background-class="bg-muted!"
          :src="src"
          :stencil-component="CircleStencil"
          :stencil-props="stencilProps"
          :stencil-size="circleSize"
          :resize-image="{ adjustStencil: false }"
          image-restriction="none"
          :position-restrictions-algorithm="positionRestrictions"
          :size-restrictions-algorithm="sizeRestrictions"
          :default-size="defaultSize"
          :canvas="{ maxWidth: MAX_RESULT_SIZE, maxHeight: MAX_RESULT_SIZE, imageSmoothingQuality: 'high' }"
          :check-orientation="false"
          :transitions="false"
          :debounce="false"
          @change="onChange"
        />
      </div>
      <div class="flex items-center gap-3 text-muted-foreground">
        <ZoomOutIcon class="size-4 shrink-0" />
        <input v-model.number="zoom" type="range" min="0" max="100" step="any" aria-label="Zoom" class="min-w-0 flex-1 accent-primary">
        <ZoomInIcon class="size-4 shrink-0" />
      </div>
      <FormAlert v-if="error" type="error" message="Could not use this picture. Please try another one." />
      <DialogFooter>
        <Button type="button" variant="ghost" @click="emit('cancel')">
          Cancel
        </Button>
        <Button type="button" :disabled="applying || !size" @click="apply">
          Apply
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
