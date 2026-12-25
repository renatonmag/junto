import type { Id } from './_generated/dataModel'
import { Presence } from '@convex-dev/presence'
import { v } from 'convex/values'
import { components } from './_generated/api'
import { mutation, query } from './_generated/server'
import { HEARTBEAT_INTERVAL } from './podRules'
import { requireParticipant } from './posts'

// Each pod is a room, and each tab with the pod's page open is a session in it
export const presence = new Presence<Id<'pods'>>(components.presence)

/**
 * Keeps a tab online in a pod. Without another one, the tab goes offline after
 * 2.5 times HEARTBEAT_INTERVAL. Returns the token that `disconnect` takes.
 */
export const heartbeat = mutation({
  args: { podId: v.string(), sessionId: v.string() },
  handler: async (ctx, { podId, sessionId }) => {
    const { userId, pod } = await requireParticipant(ctx, podId)
    const { sessionToken } = await presence.heartbeat(ctx, pod._id, userId, sessionId, HEARTBEAT_INTERVAL)
    return sessionToken
  }
})

/**
 * Takes a tab offline. Can't check auth, because a closing tab calls it without
 * the user's credentials: the token, which only that tab has, is what allows it.
 */
export const disconnect = mutation({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    await presence.disconnect(ctx, sessionToken)
  }
})

/** How many people have the pod's page open. Someone with several tabs counts once. */
export const countOnline = query({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const { pod } = await requireParticipant(ctx, podId)
    // Only participants can be online, so there are never many
    return (await presence.listRoom(ctx, pod._id, true)).length
  }
})
