import type { Doc } from './_generated/dataModel'
import type { QueryCtx } from './_generated/server'
import { paginationOptsValidator } from 'convex/server'
import { v } from 'convex/values'
import { internal } from './_generated/api'
import { internalMutation, mutation, query } from './_generated/server'
import { CLEANUP_BATCH_SIZE, requireUserId } from './pods'
import { getPublicUser } from './profiles'

// The most notifications the sidebar counts. It shows a + when there are more
const MAX_COUNTED = 99

// Counted from when the user clicked it. Unseen notifications are never deleted
const SEEN_LIFETIME = 90 * 24 * 60 * 60 * 1000

/** How many notifications the user hasn't seen, as the sidebar shows it: "99+" when there are too many to count. */
export const countUnseen = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx)
    const notifications = await ctx.db
      .query('notifications')
      .withIndex('by_user_and_seen_at', q => q.eq('userId', userId).eq('seenAt', undefined))
      .take(MAX_COUNTED + 1)
    return notifications.length > MAX_COUNTED ? `${MAX_COUNTED}+` : String(notifications.length)
  }
})

/** Marks one of the user's notifications as seen, when they click or tap it. */
export const markSeen = mutation({
  args: { notificationId: v.id('notifications') },
  handler: async (ctx, { notificationId }) => {
    const userId = await requireUserId(ctx)
    const notification = await ctx.db.get('notifications', notificationId)
    // It may have just been deleted with its pod or post
    if (!notification || notification.userId !== userId || notification.seenAt !== undefined) return
    await ctx.db.patch('notifications', notificationId, { seenAt: Date.now() })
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
    // Otherwise a comment is on a post that the user commented on too
    isOwnPost: post?.authorId === notification.userId,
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
