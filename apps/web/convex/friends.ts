import type { Doc } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'
import type { PaginationOptions } from 'convex/server'
import { paginationOptsValidator } from 'convex/server'
import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { acceptWaitingConversation } from './chats'
import { requireUserId } from './pods'
import { findProfile, findProfileByHandle, getPublicUser } from './profiles'

type Status = Doc<'friends'>['status']

// The most requests the sidebar counts. It shows a + when there are more
const MAX_COUNTED_REQUESTS = 99

/** The user's side of what connects them to someone, or null when nothing does. */
function findConnection(ctx: QueryCtx | MutationCtx, userId: string, friendId: string) {
  return ctx.db
    .query('friends')
    .withIndex('by_user_and_friend', q => q.eq('userId', userId).eq('friendId', friendId))
    .first()
}

/** Whether two people are friends. A request isn't enough. */
export async function areFriends(ctx: QueryCtx | MutationCtx, userId: string, friendId: string) {
  return (await findConnection(ctx, userId, friendId))?.status === 'friends'
}

/** The IDs of the user and of the person with this handle. Throws when there is no such person. */
async function requirePair(ctx: MutationCtx, handle: string) {
  const userId = await requireUserId(ctx)
  const profile = await findProfileByHandle(ctx, handle)
  if (!profile) throw new ConvexError({ code: 'NOT_FOUND' })
  return { userId, friendId: profile.userId }
}

async function changeFriendCount(ctx: MutationCtx, userId: string, change: 1 | -1) {
  const profile = await findProfile(ctx, userId)
  if (profile) await ctx.db.patch('userProfiles', profile._id, { friendCount: Math.max(0, (profile.friendCount ?? 0) + change) })
}

/** Turns a request between two people, sent by either of them, into a friendship. */
async function befriend(ctx: MutationCtx, userId: string, friendId: string) {
  for (const [from, to] of [[userId, friendId], [friendId, userId]] as const) {
    const connection = await findConnection(ctx, from, to)
    if (connection) await ctx.db.patch('friends', connection._id, { status: 'friends' })
    await changeFriendCount(ctx, from, 1)
  }
  await acceptWaitingConversation(ctx, userId, friendId)
}

/**
 * Deletes both sides of a connection, but only if the user's side still has this
 * status: canceling a request that was just accepted must not end the friendship.
 */
async function disconnect(ctx: MutationCtx, handle: string, status: Status) {
  const { userId, friendId } = await requirePair(ctx, handle)
  const connection = await findConnection(ctx, userId, friendId)
  if (connection?.status !== status) return
  const otherSide = await findConnection(ctx, friendId, userId)
  await ctx.db.delete('friends', connection._id)
  if (otherSide) await ctx.db.delete('friends', otherSide._id)
  if (status !== 'friends') return
  await changeFriendCount(ctx, userId, -1)
  await changeFriendCount(ctx, friendId, -1)
}

/** What connects the user to the person with this handle, or null when nobody has it. */
export const getConnection = query({
  args: { handle: v.string() },
  handler: async (ctx, { handle }): Promise<Status | 'none' | 'self' | null> => {
    const userId = await requireUserId(ctx)
    const profile = await findProfileByHandle(ctx, handle)
    if (!profile) return null
    if (profile.userId === userId) return 'self'
    return (await findConnection(ctx, userId, profile.userId))?.status ?? 'none'
  }
})

/** Asks someone to be friends. If they already asked the user, both become friends at once. */
export const sendRequest = mutation({
  args: { handle: v.string() },
  handler: async (ctx, { handle }) => {
    const { userId, friendId } = await requirePair(ctx, handle)
    if (userId === friendId) throw new ConvexError({ code: 'FORBIDDEN' })
    const connection = await findConnection(ctx, userId, friendId)
    if (connection?.status === 'received') await befriend(ctx, userId, friendId)
    if (connection) return
    await ctx.db.insert('friends', { userId, friendId, status: 'requested' })
    await ctx.db.insert('friends', { userId: friendId, friendId: userId, status: 'received' })
  }
})

/** Accepts a request the user received. Throws when it was canceled in the meantime. */
export const acceptRequest = mutation({
  args: { handle: v.string() },
  handler: async (ctx, { handle }) => {
    const { userId, friendId } = await requirePair(ctx, handle)
    const connection = await findConnection(ctx, userId, friendId)
    // It may already be accepted, for example in another tab
    if (connection?.status === 'friends') return
    if (connection?.status !== 'received') throw new ConvexError({ code: 'NOT_FOUND' })
    await befriend(ctx, userId, friendId)
  }
})

/** Deletes a request the user received. The other person isn't told, and can ask again. */
export const declineRequest = mutation({
  args: { handle: v.string() },
  handler: (ctx, { handle }) => disconnect(ctx, handle, 'received')
})

/** Takes back a request the user sent. */
export const cancelRequest = mutation({
  args: { handle: v.string() },
  handler: (ctx, { handle }) => disconnect(ctx, handle, 'requested')
})

/** Ends a friendship for both people. The other person isn't told. */
export const removeFriend = mutation({
  args: { handle: v.string() },
  handler: (ctx, { handle }) => disconnect(ctx, handle, 'friends')
})

/** The people the user has this connection with, newest request first. */
async function listPeople(ctx: QueryCtx, status: Status, paginationOpts: PaginationOptions) {
  const userId = await requireUserId(ctx)
  const connections = await ctx.db
    .query('friends')
    .withIndex('by_user_and_status', q => q.eq('userId', userId).eq('status', status))
    .order('desc')
    .paginate(paginationOpts)
  const people = await Promise.all(connections.page.map(async ({ _id, friendId }) => {
    const user = await getPublicUser(ctx, friendId)
    return user && { key: _id as string, ...user }
  }))
  return { ...connections, page: people.filter(person => person !== null) }
}

/** The user's own friends. Nobody else can see who they are. */
export const listFriends = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: (ctx, { paginationOpts }) => listPeople(ctx, 'friends', paginationOpts)
})

/** The requests waiting for the user's answer. */
export const listRequests = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: (ctx, { paginationOpts }) => listPeople(ctx, 'received', paginationOpts)
})

/** How many requests wait for the user's answer, as the sidebar shows it: "99+" when there are too many to count. */
export const countRequests = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx)
    const requests = await ctx.db
      .query('friends')
      .withIndex('by_user_and_status', q => q.eq('userId', userId).eq('status', 'received'))
      .take(MAX_COUNTED_REQUESTS + 1)
    return requests.length > MAX_COUNTED_REQUESTS ? `${MAX_COUNTED_REQUESTS}+` : String(requests.length)
  }
})
