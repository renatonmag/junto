import type { MutationCtx, QueryCtx } from './_generated/server'
import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { canInvite, findActivePod, findInvite, findReusableInvite, requireUserId } from './pods'
import { requireParticipant } from './posts'
import { getPublicUser } from './profiles'

/** The user and the pod. Throws when they can't invite people to it. */
async function requireInviter(ctx: QueryCtx | MutationCtx, podId: string) {
  const { userId, pod } = await requireParticipant(ctx, podId)
  if (!await canInvite(ctx, pod, userId)) throw new ConvexError({ code: 'FORBIDDEN' })
  return { userId, pod }
}

/** The code of the pod's reusable invite, or null when it has none that works. The owner and moderators share it. */
export const getReusableInvite = query({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { pod } = await requireInviter(ctx, podId)
    const invite = await findReusableInvite(ctx, pod._id)
    return invite && await canInvite(ctx, pod, invite.creatorId) ? invite.code : null
  }
})

/** Creates the pod's reusable invite. Does nothing when it already has one that works. */
export const createReusableInvite = mutation({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { userId, pod } = await requireInviter(ctx, podId)
    const invite = await findReusableInvite(ctx, pod._id)
    if (invite) {
      if (await canInvite(ctx, pod, invite.creatorId)) return
      await ctx.db.delete('podInvites', invite._id)
    }
    await ctx.db.insert('podInvites', { podId: pod._id, creatorId: userId, code: crypto.randomUUID(), reusable: true })
  }
})

/** Turns off the pod's reusable invite for good. The next one has another code. */
export const deleteReusableInvite = mutation({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { pod } = await requireInviter(ctx, podId)
    const invite = await findReusableInvite(ctx, pod._id)
    if (invite) await ctx.db.delete('podInvites', invite._id)
  }
})

/** The code of the user's own latest unused invite for one person, or null. */
export const getMyInvite = query({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { userId, pod } = await requireInviter(ctx, podId)
    // Two are enough, as at most one is reusable
    const invites = await ctx.db
      .query('podInvites')
      .withIndex('by_pod_and_creator', q => q.eq('podId', pod._id).eq('creatorId', userId))
      .order('desc')
      .take(2)
    return invites.find(invite => !invite.reusable)?.code ?? null
  }
})

/** Creates an invite that lets one person join the pod. Earlier ones keep working. */
export const createInvite = mutation({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { userId, pod } = await requireInviter(ctx, podId)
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
    // Anyone may have passed on a reusable one, so it doesn't say who it is from
    if (invite.reusable) return { inviterName: null, reusable: true }
    const inviter = await getPublicUser(ctx, invite.creatorId)
    // The name is null when the inviter's account is gone
    return { inviterName: inviter?.name ?? null, reusable: false }
  }
})
