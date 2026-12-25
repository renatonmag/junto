import type { MutationCtx, QueryCtx } from './_generated/server'
import { ConvexError, v } from 'convex/values'
import { internal } from './_generated/api'
import { internalMutation, mutation, query } from './_generated/server'
import { authComponent } from './auth'
import { findMute, notifyModerator, notifyPodDeleted } from './notify'
import { presence } from './podPresence'
import { CLEANUP_BATCH_SIZE, deleteImage, findActivePod, podDetailsValidator, podImages, requireCompleteDetails, requireUserId, saveDetails } from './pods'
import { requireParticipant } from './posts'
import { getPublicUser } from './profiles'

/** An active pod that the user owns, or null when it no longer exists. Throws when it's someone else's. */
async function findOwnPod(ctx: QueryCtx | MutationCtx, podId: string) {
  const userId = await requireUserId(ctx)
  const pod = await findActivePod(ctx, podId)
  if (pod && pod.ownerId !== userId) throw new ConvexError({ code: 'FORBIDDEN' })
  return pod
}

/** The user's own notification settings for a pod they are in. */
export const getNotificationSettings = query({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { userId, pod } = await requireParticipant(ctx, podId)
    return { disabled: await findMute(ctx, pod._id, userId) !== null }
  }
})

export const setNotificationsDisabled = mutation({
  args: { podId: v.string(), disabled: v.boolean() },
  handler: async (ctx, { podId, disabled }) => {
    const { userId, pod } = await requireParticipant(ctx, podId)
    const mute = await findMute(ctx, pod._id, userId)
    if (disabled && !mute) await ctx.db.insert('mutedPods', { podId: pod._id, userId })
    if (!disabled && mute) await ctx.db.delete('mutedPods', mute._id)
  }
})

/** Everyone in the pod: its owner, and then the members in the order they joined. Only for its participants. */
export const listParticipants = query({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { pod } = await requireParticipant(ctx, podId)
    // Never many: see MAX_MAX_PARTICIPANTS
    const members = await ctx.db
      .query('podMembers')
      .withIndex('by_pod_and_user', q => q.eq('podId', pod._id))
      .collect()
    members.sort((a, b) => a._creationTime - b._creationTime)
    const people = await Promise.all([pod.ownerId, ...members.map(({ userId }) => userId)].map(async (userId) => {
      const user = await getPublicUser(ctx, userId)
      return user && { ...user, isOwner: userId === pod.ownerId }
    }))
    return people.filter(person => person !== null)
  }
})

/** Everyone who joined the pod, for its owner to choose moderators. Doesn't include the owner. */
export const listMembers = query({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const pod = await findOwnPod(ctx, podId)
    if (!pod) return []
    const members = await ctx.db
      .query('podMembers')
      .withIndex('by_pod_and_user', q => q.eq('podId', pod._id))
      .collect()
    const items = await Promise.all(members.map(async ({ _id, userId, isModerator }) => {
      const user = await authComponent.getAnyUserById(ctx, userId)
      // Leaves out private fields, such as the email. Null when the account is gone
      return user && { _id, name: user.name, image: user.image ?? null, isModerator: isModerator ?? false }
    }))
    return items.filter(item => item !== null)
  }
})

/** Makes a member a moderator, or a regular member again. Only the pod's owner can. */
export const setModerator = mutation({
  args: { memberId: v.id('podMembers'), isModerator: v.boolean() },
  handler: async (ctx, { memberId, isModerator }) => {
    await requireUserId(ctx)
    const member = await ctx.db.get('podMembers', memberId)
    const pod = member && await findOwnPod(ctx, member.podId)
    if (!pod) throw new ConvexError({ code: 'NOT_FOUND' })
    await ctx.db.patch('podMembers', memberId, { isModerator })
    if (isModerator && !member.isModerator) await notifyModerator(ctx, pod, member.userId)
  }
})

/** Changes what the pod's about page shows, and its maximum size. Only its owner can. */
export const updatePod = mutation({
  args: { podId: v.string(), ...podDetailsValidator.fields },
  handler: async (ctx, { podId, ...details }) => {
    const pod = await findOwnPod(ctx, podId)
    if (!pod) throw new ConvexError({ code: 'NOT_FOUND' })
    requireCompleteDetails(details)
    if (details.maxParticipants < (pod.participantCount ?? 1)) throw new ConvexError({ code: 'TOO_MANY_PARTICIPANTS' })
    await saveDetails(ctx, pod, { ...details, title: details.title.trim() })
  }
})

/** Permanently deletes a pod and everything in it. Only its owner can. */
export const deletePod = mutation({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const pod = await findOwnPod(ctx, podId)
    // It may already be deleted, for example in another tab
    if (!pod) return
    await notifyPodDeleted(ctx, pod)
    // Without the pod nobody can reach the rest, which can be too much to delete at once
    await ctx.db.delete('pods', pod._id)
    await presence.removeRoom(ctx, pod._id)
    await ctx.scheduler.runAfter(0, internal.podSettings.deletePodContents, { podId: pod._id })
  }
})

/** Deletes what a deleted pod leaves behind, in batches. */
export const deletePodContents = internalMutation({
  args: { podId: v.id('pods') },
  handler: async (ctx, { podId }) => {
    const posts = await ctx.db.query('posts').withIndex('by_pod', q => q.eq('podId', podId)).take(CLEANUP_BATCH_SIZE)
    const members = await ctx.db.query('podMembers').withIndex('by_pod_and_user', q => q.eq('podId', podId)).take(CLEANUP_BATCH_SIZE)
    const mutes = await ctx.db.query('mutedPods').withIndex('by_pod_and_user', q => q.eq('podId', podId)).take(CLEANUP_BATCH_SIZE)
    const notifications = await ctx.db.query('notifications').withIndex('by_pod', q => q.eq('podId', podId)).take(CLEANUP_BATCH_SIZE)
    const invites = await ctx.db.query('podInvites').withIndex('by_pod_and_creator', q => q.eq('podId', podId)).take(CLEANUP_BATCH_SIZE)
    const images = await podImages(ctx, podId).take(CLEANUP_BATCH_SIZE)

    for (const post of posts) await ctx.db.delete('posts', post._id)
    for (const member of members) await ctx.db.delete('podMembers', member._id)
    for (const mute of mutes) await ctx.db.delete('mutedPods', mute._id)
    for (const notification of notifications) await ctx.db.delete('notifications', notification._id)
    for (const invite of invites) await ctx.db.delete('podInvites', invite._id)
    for (const image of images) await deleteImage(ctx, image)

    if ([posts, members, mutes, notifications, invites, images].some(batch => batch.length === CLEANUP_BATCH_SIZE)) {
      await ctx.scheduler.runAfter(0, internal.podSettings.deletePodContents, { podId })
    }
  }
})
