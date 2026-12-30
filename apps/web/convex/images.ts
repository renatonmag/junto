import type { Doc, Id } from './_generated/dataModel'
import type { MutationCtx } from './_generated/server'
import { POD_IMAGE_TYPES } from './podRules'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024

/** Whether a pod or a profile already has this file, so nobody else can claim or delete it. */
async function isClaimed(ctx: MutationCtx, storageId: Id<'_storage'>) {
  const podImage = await ctx.db
    .query('podImages')
    .withIndex('by_storage_id', q => q.eq('storageId', storageId))
    .first()
  if (podImage) return true
  const profile = await ctx.db
    .query('userProfiles')
    .withIndex('by_image_storage_id', q => q.eq('imageStorageId', storageId))
    .first()
  return profile !== null
}

/** The public URL of a file that was just uploaded, or null after deleting one that isn't an allowed image. */
export async function checkUploadedImage(ctx: MutationCtx, storageId: Id<'_storage'>) {
  const file = await ctx.db.system.get('_storage', storageId)
  if (!file || await isClaimed(ctx, storageId)) return null

  const url = await ctx.storage.getUrl(storageId)
  if (!url || file.size > MAX_IMAGE_SIZE || !POD_IMAGE_TYPES.includes(file.contentType ?? '')) {
    await ctx.storage.delete(storageId)
    return null
  }
  return url
}

export async function deleteFile(ctx: MutationCtx, storageId: Id<'_storage'>) {
  // Deleting a file that is already gone, for example from the dashboard, throws
  if (await ctx.db.system.get('_storage', storageId)) await ctx.storage.delete(storageId)
}

/** The URLs of the uploaded images in the Markdown, without duplicates. */
function uploadedUrls(markdown: string) {
  return [...new Set(markdown.match(/https?:\/\/[^\s()<>"]+\/api\/storage\/[\w-]+/g))]
}

/** The pod's image with this URL, or null. Only finds files uploaded to this pod. */
export function findPodImage(ctx: MutationCtx, podId: Id<'pods'>, url: string) {
  return ctx.db
    .query('podImages')
    .withIndex('by_pod_and_url', q => q.eq('podId', podId).eq('url', url))
    .first()
}

async function findPodImages(ctx: MutationCtx, podId: Id<'pods'>, urls: string[]) {
  const images = await Promise.all(urls.map(url => findPodImage(ctx, podId, url)))
  return images.filter(image => image !== null)
}

/** Sets or clears the image's unusedSince. `pod` is null when it was deleted. */
async function updateUnusedSince(ctx: MutationCtx, pod: Doc<'pods'> | null, image: Doc<'podImages'>) {
  const used = pod?.image === image.url
    || pod?.description.includes(image.url)
    || await ctx.db.query('imageUses').withIndex('by_image', q => q.eq('imageId', image._id)).first() !== null
  const wasUsed = image.unusedSince === undefined
  if (used !== wasUsed) await ctx.db.patch('podImages', image._id, { unusedSince: used ? undefined : Date.now() })
}

/** Keeps track of the images that a pod itself uses. Has to run after its details change from `before` to `after`. */
export async function updatePodImageUse(ctx: MutationCtx, before: Doc<'pods'>, after: Doc<'pods'>) {
  const urls = [before, after].flatMap(pod => [...uploadedUrls(pod.description), ...pod.image ? [pod.image] : []])
  for (const image of await findPodImages(ctx, after._id, [...new Set(urls)])) await updateUnusedSince(ctx, after, image)
}

/** Keeps track of the images in a post, or in one of its comments. Has to run whenever its Markdown is saved. */
export async function saveImageUses(ctx: MutationCtx, pod: Doc<'pods'>, postId: Id<'posts'>, commentId: Id<'comments'> | undefined, markdown: string) {
  const uses = await ctx.db
    .query('imageUses')
    .withIndex('by_post_and_comment', q => q.eq('postId', postId).eq('commentId', commentId))
    .collect()
  const images = await findPodImages(ctx, pod._id, uploadedUrls(markdown))
  for (const use of uses) {
    if (!images.some(image => image._id === use.imageId)) await deleteImageUse(ctx, pod, use)
  }
  for (const image of images) {
    if (uses.some(use => use.imageId === image._id)) continue
    await ctx.db.insert('imageUses', { imageId: image._id, podId: pod._id, postId, commentId })
    await updateUnusedSince(ctx, pod, image)
  }
}

/** `pod` is null when it was deleted. The image itself is deleted later, when nothing else uses it. */
export async function deleteImageUse(ctx: MutationCtx, pod: Doc<'pods'> | null, use: Doc<'imageUses'>) {
  await ctx.db.delete('imageUses', use._id)
  const image = await ctx.db.get('podImages', use.imageId)
  if (image) await updateUnusedSince(ctx, pod, image)
}
