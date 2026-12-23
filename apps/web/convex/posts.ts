import type { MutationCtx, QueryCtx } from './_generated/server'
import { paginationOptsValidator } from 'convex/server'
import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { authComponent } from './auth'
import { hasMarkdownContent, MAX_POST_TEXT_LENGTH, MAX_POST_TITLE_LENGTH } from './podRules'
import { canModerate, findActivePod, isParticipant, requireUserId } from './pods'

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
    await ctx.db.insert('posts', { podId: pod._id, authorId: userId, ...validatePost(title, text) })
  }
})

/** Changes a post. Only its author can. */
export const updatePost = mutation({
  args: { postId: v.id('posts'), title: v.string(), text: v.string() },
  handler: async (ctx, { postId, title, text }) => {
    await requireUserId(ctx)
    const post = await ctx.db.get('posts', postId)
    if (!post) throw new ConvexError({ code: 'NOT_FOUND' })
    const { userId } = await requireParticipant(ctx, post.podId)
    if (post.authorId !== userId) throw new ConvexError({ code: 'FORBIDDEN' })
    await ctx.db.patch('posts', post._id, validatePost(title, text))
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
    const authorIds = [...new Set(posts.page.map(post => post.authorId))]
    const authors = new Map(await Promise.all(authorIds.map(async (id) => {
      const user = await authComponent.getAnyUserById(ctx, id)
      // Leaves out private fields, such as the email. Null when the account is gone
      return [id, user && { name: user.name, image: user.image ?? null }] as const
    })))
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
