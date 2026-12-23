import type { MutationCtx, QueryCtx } from './_generated/server'
import { paginationOptsValidator } from 'convex/server'
import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { authComponent } from './auth'
import { hasMarkdownContent, MAX_POST_TEXT_LENGTH, MAX_POST_TITLE_LENGTH } from './podRules'
import { findActivePod, isParticipant, requireUserId } from './pods'

/** The user and an active pod they are in. Throws when they aren't: posts are only for participants. */
async function requireParticipant(ctx: QueryCtx | MutationCtx, podId: string) {
  const userId = await requireUserId(ctx)
  const pod = await findActivePod(ctx, podId)
  if (!pod) throw new ConvexError({ code: 'NOT_FOUND' })
  if (!await isParticipant(ctx, pod, userId)) throw new ConvexError({ code: 'FORBIDDEN' })
  return { userId, pod }
}

export const createPost = mutation({
  args: { podId: v.string(), title: v.string(), text: v.string() },
  handler: async (ctx, { podId, title, text }) => {
    const { userId, pod } = await requireParticipant(ctx, podId)
    const trimmedTitle = title.trim()
    if (!trimmedTitle) throw new ConvexError({ code: 'TITLE_REQUIRED' })
    if (!hasMarkdownContent(text)) throw new ConvexError({ code: 'TEXT_REQUIRED' })
    if (trimmedTitle.length > MAX_POST_TITLE_LENGTH || text.length > MAX_POST_TEXT_LENGTH) {
      throw new ConvexError({ code: 'TOO_LONG' })
    }
    await ctx.db.insert('posts', { podId: pod._id, authorId: userId, title: trimmedTitle, text })
  }
})

/** A pod's posts, newest first. */
export const listPosts = query({
  args: { podId: v.string(), paginationOpts: paginationOptsValidator },
  handler: async (ctx, { podId, paginationOpts }) => {
    const { pod } = await requireParticipant(ctx, podId)
    const posts = await ctx.db
      .query('posts')
      .withIndex('by_pod', q => q.eq('podId', pod._id))
      .order('desc')
      .paginate(paginationOpts)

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
        author: authors.get(authorId) ?? null
      }))
    }
  }
})
