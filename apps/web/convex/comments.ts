import type { Id } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'
import { paginationOptsValidator } from 'convex/server'
import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { saveImageUses } from './images'
import { deleteCommentNotifications, notifyComment } from './notify'
import { hasMarkdownContent, MAX_COMMENT_LENGTH } from './podRules'
import { canModerate, isParticipant, requireUserId } from './pods'
import { requireParticipant } from './posts'
import { getPublicUsers } from './profiles'

/** The user and a post in a pod they are in. Throws when they aren't: comments are only for participants. */
async function requirePost(ctx: QueryCtx | MutationCtx, postId: Id<'posts'>) {
  await requireUserId(ctx)
  const post = await ctx.db.get('posts', postId)
  if (!post) throw new ConvexError({ code: 'NOT_FOUND' })
  const { userId, pod } = await requireParticipant(ctx, post.podId)
  return { userId, pod, post }
}

/** Throws when a comment can't have this text. */
function validateText(text: string) {
  if (!hasMarkdownContent(text)) throw new ConvexError({ code: 'TEXT_REQUIRED' })
  if (text.length > MAX_COMMENT_LENGTH) throw new ConvexError({ code: 'TOO_LONG' })
}

export const createComment = mutation({
  args: { postId: v.id('posts'), text: v.string() },
  handler: async (ctx, { postId, text }) => {
    const { userId, pod, post } = await requirePost(ctx, postId)
    validateText(text)
    const commentId = await ctx.db.insert('comments', { podId: pod._id, postId: post._id, authorId: userId, text })
    await saveImageUses(ctx, pod, post._id, commentId, text)
    // Someone who left the pod can't open the post
    if (await isParticipant(ctx, pod, post.authorId)) await notifyComment(ctx, pod, post, userId, commentId)
  }
})

/** Changes a comment. Only its author can. */
export const updateComment = mutation({
  args: { commentId: v.id('comments'), text: v.string() },
  handler: async (ctx, { commentId, text }) => {
    await requireUserId(ctx)
    const comment = await ctx.db.get('comments', commentId)
    if (!comment) throw new ConvexError({ code: 'NOT_FOUND' })
    const { userId, pod, post } = await requirePost(ctx, comment.postId)
    if (comment.authorId !== userId) throw new ConvexError({ code: 'FORBIDDEN' })
    validateText(text)
    await ctx.db.patch('comments', comment._id, { text })
    await saveImageUses(ctx, pod, post._id, comment._id, text)
  }
})

/** Permanently deletes a comment. Its author can, and so can the pod's owner and moderators. */
export const deleteComment = mutation({
  args: { commentId: v.id('comments') },
  handler: async (ctx, { commentId }) => {
    await requireUserId(ctx)
    const comment = await ctx.db.get('comments', commentId)
    // It may already be deleted, for example in another tab
    if (!comment) return
    const { userId, pod, post } = await requirePost(ctx, comment.postId)
    if (comment.authorId !== userId && !await canModerate(ctx, pod, userId)) throw new ConvexError({ code: 'FORBIDDEN' })
    await ctx.db.delete('comments', comment._id)
    await deleteCommentNotifications(ctx, comment._id)
    // Without any text it uses no images
    await saveImageUses(ctx, pod, post._id, comment._id, '')
  }
})

/** A post's comments, newest first. */
export const listComments = query({
  args: { postId: v.id('posts'), paginationOpts: paginationOptsValidator },
  handler: async (ctx, { postId, paginationOpts }) => {
    const { userId, pod, post } = await requirePost(ctx, postId)
    const comments = await ctx.db
      .query('comments')
      .withIndex('by_post', q => q.eq('postId', post._id))
      .order('desc')
      .paginate(paginationOpts)

    const isModerating = await canModerate(ctx, pod, userId)
    const authors = await getPublicUsers(ctx, comments.page.map(comment => comment.authorId))
    return {
      ...comments,
      page: comments.page.map(({ _id, _creationTime, authorId, text }) => ({
        _id,
        _creationTime,
        text,
        author: authors.get(authorId) ?? null,
        // What the user can do with it
        canEdit: authorId === userId,
        canDelete: authorId === userId || isModerating
      }))
    }
  }
})
