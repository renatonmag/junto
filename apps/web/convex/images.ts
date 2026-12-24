import type { Id } from './_generated/dataModel'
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
