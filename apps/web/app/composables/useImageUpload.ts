import { api } from '#convex/api'

/** Uploads images for a pod or draft to Convex storage. `upload` returns the public URL, or null after setting `error`. */
export function useImageUpload(podId: string) {
  const uploadFile = useFileUpload()
  const { mutate: saveImage } = useConvexMutation(api.pods.saveImage)

  const uploads = ref(0)
  const error = ref<string>()

  async function upload(file: File) {
    uploads.value++
    error.value = undefined
    try {
      const url = await saveImage({ podId, storageId: await uploadFile(file) })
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
