import type { Doc, Id } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'

// Creates and removes notifications when something happens in a pod. What the
// web app calls is in notifications.ts

type Notification = Pick<Doc<'notifications'>, 'type' | 'podId' | 'actorId' | 'postId' | 'podTitle'>

export function findMute(ctx: QueryCtx | MutationCtx, podId: Id<'pods'>, userId: string) {
  return ctx.db
    .query('mutedPods')
    .withIndex('by_pod_and_user', q => q.eq('podId', podId).eq('userId', userId))
    .first()
}

/** Notifies one participant, unless they muted the pod. */
async function notify(ctx: MutationCtx, podId: Id<'pods'>, userId: string, notification: Notification) {
  if (await findMute(ctx, podId, userId)) return
  await ctx.db.insert('notifications', { userId, ...notification })
}

/** Notifies everyone in the pod except the person who caused it. */
async function notifyOthers(ctx: MutationCtx, pod: Doc<'pods'>, actorId: string, notification: Notification) {
  // Never many: see MAX_MAX_PARTICIPANTS
  const members = await ctx.db
    .query('podMembers')
    .withIndex('by_pod_and_user', q => q.eq('podId', pod._id))
    .collect()
  for (const userId of [pod.ownerId, ...members.map(member => member.userId)]) {
    if (userId !== actorId) await notify(ctx, pod._id, userId, notification)
  }
}

export function notifyPost(ctx: MutationCtx, pod: Doc<'pods'>, authorId: string, postId: Id<'posts'>) {
  return notifyOthers(ctx, pod, authorId, { type: 'post', podId: pod._id, actorId: authorId, postId })
}

export function notifyJoin(ctx: MutationCtx, pod: Doc<'pods'>, userId: string) {
  return notifyOthers(ctx, pod, userId, { type: 'join', podId: pod._id, actorId: userId })
}

/** Tells a member that the owner made them a moderator. */
export function notifyModerator(ctx: MutationCtx, pod: Doc<'pods'>, userId: string) {
  return notify(ctx, pod._id, userId, { type: 'moderator', podId: pod._id, actorId: pod.ownerId })
}

/** Has to run while the pod still has its members. */
export function notifyPodDeleted(ctx: MutationCtx, pod: Doc<'pods'>) {
  // Without the podId, so it isn't deleted with the rest of the pod
  return notifyOthers(ctx, pod, pod.ownerId, { type: 'podDeleted', actorId: pod.ownerId, podTitle: pod.title })
}

/** Deletes the notifications about a post. */
export async function deletePostNotifications(ctx: MutationCtx, postId: Id<'posts'>) {
  // At most one per participant
  const notifications = await ctx.db
    .query('notifications')
    .withIndex('by_post', q => q.eq('postId', postId))
    .collect()
  for (const notification of notifications) await ctx.db.delete('notifications', notification._id)
}
