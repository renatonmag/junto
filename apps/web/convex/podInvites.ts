import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { canInvite, findActivePod, findInvite, requireUserId } from './pods'
import { requireParticipant } from './posts'
import { getPublicUser } from './profiles'

/** The code of the user's own latest unused invite to the pod, or null. */
export const getMyInvite = query({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { userId, pod } = await requireParticipant(ctx, podId)
    if (!await canInvite(ctx, pod, userId)) throw new ConvexError({ code: 'FORBIDDEN' })
    const invite = await ctx.db
      .query('podInvites')
      .withIndex('by_pod_and_creator', q => q.eq('podId', pod._id).eq('creatorId', userId))
      .order('desc')
      .first()
    return invite?.code ?? null
  }
})

/** Creates an invite that lets one person join the pod. Earlier ones keep working. */
export const createInvite = mutation({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { userId, pod } = await requireParticipant(ctx, podId)
    if (!await canInvite(ctx, pod, userId)) throw new ConvexError({ code: 'FORBIDDEN' })
    await ctx.db.insert('podInvites', { podId: pod._id, creatorId: userId, code: crypto.randomUUID() })
  }
})

/** Who sent an invite, for the person who opened its link. Null when the invite doesn't work, or was used. */
export const getInvite = query({
  args: { podId: v.string(), code: v.string() },
  handler: async (ctx, { podId, code }) => {
    await requireUserId(ctx)
    const pod = await findActivePod(ctx, podId)
    const invite = pod && await findInvite(ctx, pod, code)
    if (!invite) return null
    const inviter = await getPublicUser(ctx, invite.creatorId)
    // The name is null when the inviter's account is gone
    return { inviterName: inviter?.name ?? null }
  }
})
