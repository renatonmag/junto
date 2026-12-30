import type { Doc } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'
import { paginationOptsValidator } from 'convex/server'
import { v } from 'convex/values'
import { internal } from './_generated/api'
import { internalMutation, mutation, query } from './_generated/server'
import { CLEANUP_BATCH_SIZE, findActivePod, isParticipant, requireUserId } from './pods'
import { getPublicUser } from './profiles'

// The most notifications the sidebar counts. It shows a + when there are more
const MAX_COUNTED = 99

// Counted from when the user saw it. Unseen notifications are never deleted
const SEEN_LIFETIME = 90 * 24 * 60 * 60 * 1000

/**
 * The user's unseen notifications, oldest first. With a `podId`, which comes from
 * the URL, only those that the pod's page itself shows: not the ones about
 * comments, which are inside a post.
 */
function unseen(ctx: QueryCtx | MutationCtx, userId: string, podId: string | undefined, before = Infinity) {
  const notifications = ctx.db.query('notifications')
  if (podId === undefined) {
    return notifications.withIndex('by_user_and_seen_at', q => q
      .eq('userId', userId).eq('seenAt', undefined).lte('_creationTime', before))
  }
  const id = ctx.db.normalizeId('pods', podId)
  return id && notifications
    .withIndex('by_user_and_pod_and_seen_at', q => q
      .eq('userId', userId).eq('podId', id).eq('seenAt', undefined).lte('_creationTime', before))
    .filter(q => q.neq(q.field('type'), 'comment'))
}

/** How many notifications the user hasn't seen, or how many of those a pod's page shows, as the sidebar shows it: "99+" when there are too many to count. */
export const countUnseen = query({
  args: { podId: v.optional(v.string()) },
  handler: async (ctx, { podId }) => {
    const userId = await requireUserId(ctx)
    const notifications = await unseen(ctx, userId, podId)?.take(MAX_COUNTED + 1) ?? []
    return notifications.length > MAX_COUNTED ? `${MAX_COUNTED}+` : String(notifications.length)
  }
})

async function markBatchSeen(ctx: MutationCtx, userId: string, podId: string | undefined, before: number) {
  const notifications = await unseen(ctx, userId, podId, before)?.take(CLEANUP_BATCH_SIZE) ?? []
  const seenAt = Date.now()
  for (const notification of notifications) await ctx.db.patch('notifications', notification._id, { seenAt })
  if (notifications.length === CLEANUP_BATCH_SIZE) {
    await ctx.scheduler.runAfter(0, internal.notifications.markRestSeen, { userId, podId, before })
  }
  return seenAt
}

/**
 * Marks the user's notifications as seen: all of them, or those that the page of
 * a pod they are in shows. Returns the time they are marked with, or null when
 * they aren't in the pod.
 */
export const markSeen = mutation({
  args: { podId: v.optional(v.string()) },
  handler: async (ctx, { podId }) => {
    const userId = await requireUserId(ctx)
    if (podId !== undefined) {
      // Someone who is removed with the pod's page open hasn't seen the notification about it
      const pod = await findActivePod(ctx, podId)
      if (!pod || !await isParticipant(ctx, pod, userId)) return null
    }
    return await markBatchSeen(ctx, userId, podId, Date.now())
  }
})

/** Continues markSeen when there are too many notifications to mark at once. */
export const markRestSeen = internalMutation({
  args: { userId: v.string(), podId: v.optional(v.string()), before: v.number() },
  handler: async (ctx, { userId, podId, before }) => {
    await markBatchSeen(ctx, userId, podId, before)
  }
})

/** What a notification shows, or null when its pod or post was just deleted. */
async function toListItem(ctx: QueryCtx, notification: Doc<'notifications'>) {
  const { _id, _creationTime, type, podId, postId, actorId, seenAt } = notification
  const pod = podId && await ctx.db.get('pods', podId)
  const post = postId && await ctx.db.get('posts', postId)
  if ((podId && !pod) || (postId && !post)) return null
  return {
    _id,
    _creationTime,
    type,
    podId: podId ?? null,
    podTitle: pod?.title ?? notification.podTitle ?? '',
    postId: postId ?? null,
    postTitle: post?.title ?? null,
    // Null when the account is gone
    actor: await getPublicUser(ctx, actorId),
    seenAt: seenAt ?? null
  }
}

/** The user's notifications, newest first. */
export const listNotifications = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const userId = await requireUserId(ctx)
    const notifications = await ctx.db
      .query('notifications')
      .withIndex('by_user', q => q.eq('userId', userId))
      .order('desc')
      .paginate(paginationOpts)
    const items = await Promise.all(notifications.page.map(notification => toListItem(ctx, notification)))
    return { ...notifications, page: items.filter(item => item !== null) }
  }
})

/** Deletes notifications that were seen a long time ago. Runs daily (crons.ts). */
export const deleteOldNotifications = internalMutation({
  args: {},
  handler: async (ctx) => {
    const notifications = await ctx.db
      .query('notifications')
      // Unseen ones have no seenAt, which sorts before every number
      .withIndex('by_seen_at', q => q.gt('seenAt', 0).lt('seenAt', Date.now() - SEEN_LIFETIME))
      .take(CLEANUP_BATCH_SIZE)
    for (const notification of notifications) await ctx.db.delete('notifications', notification._id)
    if (notifications.length === CLEANUP_BATCH_SIZE) {
      await ctx.scheduler.runAfter(0, internal.notifications.deleteOldNotifications, {})
    }
  }
})
