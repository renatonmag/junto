import type { MutationCtx, QueryCtx } from './_generated/server'
import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { notifyAccepted } from './notify'
import { addMember, canAcceptJoins, findActivePod, findJoinRequest, participation, requireUserId } from './pods'
import { requireParticipant } from './posts'
import { getPublicUser } from './profiles'

// The most requests the pod's page lists. Accepting one makes room for the next
const MAX_LISTED = 50

/** The active pod, for those who can accept people into it. Throws for everyone else. */
async function requireAccepter(ctx: QueryCtx | MutationCtx, podId: string) {
  const { userId, pod } = await requireParticipant(ctx, podId)
  if (!await canAcceptJoins(ctx, pod, userId)) throw new ConvexError({ code: 'FORBIDDEN' })
  return { userId, pod }
}

/** The people waiting to be let into the pod, oldest request first. Only for its owner and moderators. */
export const listJoinRequests = query({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { pod } = await requireAccepter(ctx, podId)
    const requests = await ctx.db
      .query('podJoinRequests')
      .withIndex('by_pod', q => q.eq('podId', pod._id))
      .take(MAX_LISTED)
    const people = await Promise.all(requests.map(async ({ _id, userId, message }) => {
      const user = await getPublicUser(ctx, userId)
      // Null when the account is gone
      return user && { _id, message: message ?? null, ...user }
    }))
    return people.filter(person => person !== null)
  }
})

/** Lets someone who asked to join into the pod. Only its owner and moderators can. */
export const acceptJoinRequest = mutation({
  args: { requestId: v.id('podJoinRequests') },
  handler: async (ctx, { requestId }) => {
    await requireUserId(ctx)
    const request = await ctx.db.get('podJoinRequests', requestId)
    // It may already be accepted, for example by another moderator
    if (!request) return
    const { userId, pod } = await requireAccepter(ctx, request.podId)
    await addMember(ctx, pod, request.userId, participation(pod).maxParticipants)
    await notifyAccepted(ctx, pod, userId, request.userId)
  }
})

/** Deletes someone's request to join the pod. They aren't told, and can ask again. Only its owner and moderators can. */
export const declineJoinRequest = mutation({
  args: { requestId: v.id('podJoinRequests') },
  handler: async (ctx, { requestId }) => {
    await requireUserId(ctx)
    const request = await ctx.db.get('podJoinRequests', requestId)
    // It may already be answered, for example by another moderator
    if (!request) return
    await requireAccepter(ctx, request.podId)
    await ctx.db.delete('podJoinRequests', request._id)
  }
})

/** Deletes the user's own request to join the pod. They can ask again. */
export const cancelJoinRequest = mutation({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const userId = await requireUserId(ctx)
    const pod = await findActivePod(ctx, podId)
    // It may already be answered, or the pod deleted
    const request = pod && await findJoinRequest(ctx, pod._id, userId)
    if (request) await ctx.db.delete('podJoinRequests', request._id)
  }
})
