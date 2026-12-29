import type { MutationCtx, QueryCtx } from './_generated/server'
import { paginationOptsValidator } from 'convex/server'
import { ConvexError, v } from 'convex/values'
import { internal } from './_generated/api'
import { internalMutation, mutation, query } from './_generated/server'
import { deleteImageUse, saveImageUses } from './images'
import { notifyPost } from './notify'
import { hasMarkdownContent, MAX_POST_TEXT_LENGTH, MAX_POST_TITLE_LENGTH } from './podRules'
import { canModerate, CLEANUP_BATCH_SIZE, findActivePod, isParticipant, requireUserId } from './pods'
import { getPublicUser, getPublicUsers } from './profiles'

/** The user and an active pod they are in. Throws when they aren't: posts are only for participants. */
export async function requireParticipant(ctx: QueryCtx | MutationCtx, podId: string) {
  const userId = await requireUserId(ctx)
  const pod = await findActivePod(ctx, podId)
  if (!pod) throw new ConvexError({ code: 'NOT_FOUND' })
  if (!await isParticipant(ctx, pod, userId)) throw new ConvexError({ code: 'FORBIDDEN' })
  return { userId, pod }
}

/** The title and text as they are saved. Throws when they aren't allowed. */
function validatePost(title: string, text: string) {
  const trimmedTitle = title.trim()
  if (!trimmedTitle) throw new ConvexError({ code: 'TITLE_REQUIRED' })
  if (!hasMarkdownContent(text)) throw new ConvexError({ code: 'TEXT_REQUIRED' })
  if (trimmedTitle.length > MAX_POST_TITLE_LENGTH || text.length > MAX_POST_TEXT_LENGTH) {
    throw new ConvexError({ code: 'TOO_LONG' })
  }
  return { title: trimmedTitle, text }
}

export const createPost = mutation({
  args: { podId: v.string(), title: v.string(), text: v.string() },
  handler: async (ctx, { podId, title, text }) => {
    const { userId, pod } = await requireParticipant(ctx, podId)
    const postId = await ctx.db.insert('posts', { podId: pod._id, authorId: userId, ...validatePost(title, text) })
    await saveImageUses(ctx, pod, postId, undefined, text)
    await notifyPost(ctx, pod, userId, postId)
  }
})

/** Changes a post. Only its author can. */
export const updatePost = mutation({
  args: { postId: v.id('posts'), title: v.string(), text: v.string() },
  handler: async (ctx, { postId, title, text }) => {
    await requireUserId(ctx)
    const post = await ctx.db.get('posts', postId)
    if (!post) throw new ConvexError({ code: 'NOT_FOUND' })
    const { userId, pod } = await requireParticipant(ctx, post.podId)
    if (post.authorId !== userId) throw new ConvexError({ code: 'FORBIDDEN' })
    await ctx.db.patch('posts', post._id, validatePost(title, text))
    await saveImageUses(ctx, pod, post._id, undefined, text)
  }
})

/** Permanently deletes a post. Its author can, and so can the pod's owner and moderators. */
export const deletePost = mutation({
  args: { postId: v.id('posts') },
  handler: async (ctx, { postId }) => {
    await requireUserId(ctx)
    const post = await ctx.db.get('posts', postId)
    // It may already be deleted, for example in another tab
    if (!post) return
    const { userId, pod } = await requireParticipant(ctx, post.podId)
    if (post.authorId !== userId && !await canModerate(ctx, pod, userId)) throw new ConvexError({ code: 'FORBIDDEN' })
    await ctx.db.delete('posts', post._id)
    // There can be too many to delete at once
    await ctx.scheduler.runAfter(0, internal.posts.deletePostContents, { postId: post._id })
  }
})

/** Deletes what a deleted post leaves behind, in batches: its comments, the notifications about it and them, and the uses of images in it and in them. */
export const deletePostContents = internalMutation({
  args: { postId: v.id('posts') },
  handler: async (ctx, { postId }) => {
    const comments = await ctx.db.query('comments').withIndex('by_post', q => q.eq('postId', postId)).take(CLEANUP_BATCH_SIZE)
    const notifications = await ctx.db.query('notifications').withIndex('by_post', q => q.eq('postId', postId)).take(CLEANUP_BATCH_SIZE)
    const imageUses = await ctx.db.query('imageUses').withIndex('by_post_and_comment', q => q.eq('postId', postId)).take(CLEANUP_BATCH_SIZE)

    for (const comment of comments) await ctx.db.delete('comments', comment._id)
    for (const notification of notifications) await ctx.db.delete('notifications', notification._id)
    for (const use of imageUses) await deleteImageUse(ctx, await ctx.db.get('pods', use.podId), use)

    if ([comments, notifications, imageUses].some(batch => batch.length === CLEANUP_BATCH_SIZE)) {
      await ctx.scheduler.runAfter(0, internal.posts.deletePostContents, { postId })
    }
  }
})

/** A pod's posts, newest first. */
export const listPosts = query({
  args: { podId: v.string(), paginationOpts: paginationOptsValidator },
  handler: async (ctx, { podId, paginationOpts }) => {
    const { userId, pod } = await requireParticipant(ctx, podId)
    const posts = await ctx.db
      .query('posts')
      .withIndex('by_pod', q => q.eq('podId', pod._id))
      .order('desc')
      .paginate(paginationOpts)

    const isModerating = await canModerate(ctx, pod, userId)
    const authors = await getPublicUsers(ctx, posts.page.map(post => post.authorId))
    return {
      ...posts,
      page: posts.page.map(({ _id, _creationTime, authorId, title, text }) => ({
        _id,
        _creationTime,
        title,
        text,
        author: authors.get(authorId) ?? null,
        // What the user can do with it
        canEdit: authorId === userId,
        canDelete: authorId === userId || isModerating
      }))
    }
  }
})

/** One post of a pod, or null when it isn't there. `postId` comes from the URL, so it can be any string. */
export const getPost = query({
  args: { podId: v.string(), postId: v.string() },
  handler: async (ctx, { podId, postId }) => {
    const { pod } = await requireParticipant(ctx, podId)
    const id = ctx.db.normalizeId('posts', postId)
    const post = id && await ctx.db.get('posts', id)
    if (!post || post.podId !== pod._id) return null
    return {
      _id: post._id,
      _creationTime: post._creationTime,
      title: post.title,
      text: post.text,
      author: await getPublicUser(ctx, post.authorId)
    }
  }
})
