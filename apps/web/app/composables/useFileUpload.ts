import type { Id } from '~~/convex/_generated/dataModel'
import { api } from '#convex/api'

/** Returns a function that uploads a file to Convex storage. A mutation has to claim the file with the returned ID. */
export function useFileUpload() {
  const { mutate: generateUploadUrl } = useConvexMutation(api.pods.generateImageUploadUrl)

  return async (file: Blob) => {
    const response = await fetch(await generateUploadUrl(), {
      method: 'POST',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file
    })
    if (!response.ok) throw new Error(`Upload failed with status ${response.status}`)
    const { storageId } = await response.json() as { storageId: Id<'_storage'> }
    return storageId
  }
}
