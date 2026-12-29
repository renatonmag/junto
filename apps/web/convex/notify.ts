import type { Doc, Id } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'

// Creates and removes notifications when something happens in a pod. What the
// web app calls is in notifications.ts

type Notification = Pick<Doc<'notifications'>, 'type' | 'podId' | 'actorId' | 'postId' | 'commentId' | 'podTitle'>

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

/** Tells a post's author, who has to be in the pod, that someone else commented on it. */
export async function notifyComment(ctx: MutationCtx, pod: Doc<'pods'>, post: Doc<'posts'>, actorId: string, commentId: Id<'comments'>) {
  if (post.authorId === actorId) return
  await notify(ctx, pod._id, post.authorId, { type: 'comment', podId: pod._id, actorId, postId: post._id, commentId })
}

export function notifyJoin(ctx: MutationCtx, pod: Doc<'pods'>, userId: string) {
  return notifyOthers(ctx, pod, userId, { type: 'join', podId: pod._id, actorId: userId })
}

/** Tells the owner and moderators, who can accept it, that someone asked to join. */
export async function notifyJoinRequest(ctx: MutationCtx, pod: Doc<'pods'>, userId: string) {
  // Never many: see MAX_MAX_PARTICIPANTS
  const members = await ctx.db
    .query('podMembers')
    .withIndex('by_pod_and_user', q => q.eq('podId', pod._id))
    .collect()
  const moderators = members.filter(member => member.isModerator)
  for (const accepterId of [pod.ownerId, ...moderators.map(member => member.userId)]) {
    await notify(ctx, pod._id, accepterId, { type: 'joinRequest', podId: pod._id, actorId: userId })
  }
}

/** Tells someone who asked to join that the owner or a moderator let them in. */
export function notifyAccepted(ctx: MutationCtx, pod: Doc<'pods'>, actorId: string, userId: string) {
  return notify(ctx, pod._id, userId, { type: 'accepted', podId: pod._id, actorId })
}

/** Tells a member that the owner made them a moderator. */
export function notifyModerator(ctx: MutationCtx, pod: Doc<'pods'>, userId: string) {
  return notify(ctx, pod._id, userId, { type: 'moderator', podId: pod._id, actorId: pod.ownerId })
}

/** Tells someone that the owner or a moderator took them out of the pod. Has to run before their mute is deleted. */
export function notifyRemoved(ctx: MutationCtx, pod: Doc<'pods'>, actorId: string, userId: string) {
  return notify(ctx, pod._id, userId, { type: 'removed', podId: pod._id, actorId })
}

/** Has to run while the pod still has its members. */
export function notifyPodDeleted(ctx: MutationCtx, pod: Doc<'pods'>) {
  // Without the podId, so it isn't deleted with the rest of the pod
  return notifyOthers(ctx, pod, pod.ownerId, { type: 'podDeleted', actorId: pod.ownerId, podTitle: pod.title })
}

/** Deletes the notifications about a comment. */
export async function deleteCommentNotifications(ctx: MutationCtx, commentId: Id<'comments'>) {
  // At most one, for the post's author
  const notifications = await ctx.db
    .query('notifications')
    .withIndex('by_comment', q => q.eq('commentId', commentId))
    .collect()
  for (const notification of notifications) await ctx.db.delete('notifications', notification._id)
}
