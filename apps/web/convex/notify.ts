import type { Doc, Id } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'
import { getPublicUser } from './profiles'
import { sendPush } from './push'
import { podPushText, PUSH_CHANNELS } from './pushRules'

// Creates and removes notifications when something happens in a pod. What the
// web app calls is in notifications.ts

type Notification = Pick<Doc<'notifications'>, 'type' | 'podId' | 'actorId' | 'postId' | 'commentId' | 'podTitle'>

export function findMute(ctx: QueryCtx | MutationCtx, podId: Id<'pods'>, userId: string) {
  return ctx.db
    .query('mutedPods')
    .withIndex('by_pod_and_user', q => q.eq('podId', podId).eq('userId', userId))
    .first()
}

/** Tells a user's phones about a notification, if it is important enough. Without the post's title, which others could read on a locked phone. */
async function pushNotification(ctx: MutationCtx, userId: string, notificationId: Id<'notifications'>, { type, podId, actorId, postId }: Notification) {
  const pod = podId && await ctx.db.get('pods', podId)
  const post = postId && await ctx.db.get('posts', postId)
  const actor = await getPublicUser(ctx, actorId)
  const body = podPushText(type, actor?.name ?? 'Someone', post?.authorId === userId)
  if (pod && body) await sendPush(ctx, userId, { title: pod.title, body, channelId: PUSH_CHANNELS.pods, data: { podId: pod._id, notificationId } })
}

/** Notifies one participant, unless they muted the pod. */
async function notify(ctx: MutationCtx, podId: Id<'pods'>, userId: string, notification: Notification) {
  if (await findMute(ctx, podId, userId)) return
  const notificationId = await ctx.db.insert('notifications', { userId, ...notification })
  await pushNotification(ctx, userId, notificationId, notification)
}

/** Everyone in the pod except one person. */
async function listOthers(ctx: MutationCtx, pod: Doc<'pods'>, exceptId: string) {
  // Never many: see MAX_MAX_PARTICIPANTS
  const members = await ctx.db
    .query('podMembers')
    .withIndex('by_pod_and_user', q => q.eq('podId', pod._id))
    .collect()
  return [pod.ownerId, ...members.map(member => member.userId)].filter(userId => userId !== exceptId)
}

/** Notifies everyone in the pod except the person who caused it. */
async function notifyOthers(ctx: MutationCtx, pod: Doc<'pods'>, actorId: string, notification: Notification) {
  for (const userId of await listOthers(ctx, pod, actorId)) await notify(ctx, pod._id, userId, notification)
}

export function notifyPost(ctx: MutationCtx, pod: Doc<'pods'>, authorId: string, postId: Id<'posts'>) {
  return notifyOthers(ctx, pod, authorId, { type: 'post', podId: pod._id, actorId: authorId, postId })
}

/** Tells a post's author and everyone who commented on it that someone else did. Those who left the pod can't open the post, so they aren't told. */
export async function notifyComment(ctx: MutationCtx, pod: Doc<'pods'>, post: Doc<'posts'>, actorId: string, commentId: Id<'comments'>) {
  // Looks for a comment by each participant, as the post can have too many comments to read
  for (const userId of await listOthers(ctx, pod, actorId)) {
    const isInvolved = userId === post.authorId || await ctx.db
      .query('comments')
      .withIndex('by_post_and_author', q => q.eq('postId', post._id).eq('authorId', userId))
      .first()
    if (isInvolved) await notify(ctx, pod._id, userId, { type: 'comment', podId: pod._id, actorId, postId: post._id, commentId })
  }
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
  // At most one for each participant. Never many: see MAX_MAX_PARTICIPANTS
  const notifications = await ctx.db
    .query('notifications')
    .withIndex('by_comment', q => q.eq('commentId', commentId))
    .collect()
  for (const notification of notifications) await ctx.db.delete('notifications', notification._id)
}
