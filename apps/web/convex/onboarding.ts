import { mutation, query } from './_generated/server'
import { authComponent } from './auth'
import { ownPods, requireUserId } from './pods'
import { findProfile } from './profiles'

/** Which steps of the "Getting started" checklist the user has done, or null when they hid it. */
export const getChecklist = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx)
    const profile = await findProfile(ctx, userId)
    if (!profile || profile.checklistHidden) return null

    const [user, ownPod, membership, post, friend, request] = await Promise.all([
      authComponent.getAnyUserById(ctx, userId),
      ownPods(ctx, userId, 'active').first(),
      ctx.db.query('podMembers').withIndex('by_user', q => q.eq('userId', userId)).first(),
      ctx.db.query('posts').withIndex('by_author', q => q.eq('authorId', userId)).first(),
      ctx.db.query('friends').withIndex('by_user_and_status', q => q.eq('userId', userId).eq('status', 'friends')).first(),
      ctx.db.query('friends').withIndex('by_user_and_status', q => q.eq('userId', userId).eq('status', 'requested')).first()
    ])
    return {
      picture: !!user?.image,
      pod: !!(ownPod || membership),
      post: !!post,
      // Asking is enough: the answer is up to the other person
      friend: !!(friend || request),
      // A pod to do the last two in, or null. One they joined, if any, as other people are in it for sure
      podId: membership?.podId ?? ownPod?._id ?? null
    }
  }
})

/** Hides the checklist for good. */
export const hideChecklist = mutation({
  args: {},
  handler: async (ctx) => {
    const profile = await findProfile(ctx, await requireUserId(ctx))
    if (profile) await ctx.db.patch('userProfiles', profile._id, { checklistHidden: true })
  }
})

/** Stops the tour from starting by itself again. */
export const markTourSeen = mutation({
  args: {},
  handler: async (ctx) => {
    const profile = await findProfile(ctx, await requireUserId(ctx))
    if (profile?.tourPending) await ctx.db.patch('userProfiles', profile._id, { tourPending: undefined })
  }
})
