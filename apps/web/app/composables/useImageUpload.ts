import type { Id } from '~~/convex/_generated/dataModel'
import { api } from '#convex/api'

/** Uploads images for a pod or draft to Convex storage. `upload` returns the public URL, or null after setting `error`. */
export function useImageUpload(podId: string) {
  const { mutate: generateUploadUrl } = useConvexMutation(api.pods.generateImageUploadUrl)
  const { mutate: saveImage } = useConvexMutation(api.pods.saveImage)

  const uploads = ref(0)
  const error = ref<string>()

  async function upload(file: File) {
    uploads.value++
    error.value = undefined
    try {
      const response = await fetch(await generateUploadUrl(), {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file
      })
      if (!response.ok) throw new Error(`Upload failed with status ${response.status}`)
      const { storageId } = await response.json() as { storageId: Id<'_storage'> }

      const url = await saveImage({ podId, storageId })
      if (!url) error.value = 'Use a PNG, JPEG, GIF, WebP or AVIF image of up to 5 MB.'
      return url
    } catch {
      error.value = 'Could not upload the image. Please try again.'
      return null
    } finally {
      uploads.value--
    }
  }

  return { upload, uploading: computed(() => uploads.value > 0), error }
}
