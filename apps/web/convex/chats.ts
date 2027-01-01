import type { Infer } from 'convex/values'
import type { Doc } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'
import { MINUTE, RateLimiter } from '@convex-dev/rate-limiter'
import { paginationOptsValidator } from 'convex/server'
import { ConvexError, v } from 'convex/values'
import { components } from './_generated/api'
import { mutation, query } from './_generated/server'
import { MAX_MESSAGE_LENGTH } from './chatRules'
import { areFriends } from './friends'
import { requireUserId } from './pods'
import { findProfileByHandle, getPublicUser } from './profiles'
import { sendPush } from './push'
import { PUSH_CHANNELS } from './pushRules'

// The most unread messages the chat button counts. It shows a + when there are more
const MAX_COUNTED_UNREAD = 99

const rateLimiter = new RateLimiter(components.rateLimiter, {
  // Per user, in all of their conversations together
  sendMessage: { kind: 'token bucket', rate: 20, period: MINUTE }
})

// Which chat to show: one that exists, or the one with a person, which may not exist yet
export const chatTarget = v.union(v.object({ conversationId: v.id('conversations') }), v.object({ handle: v.string() }))

/**
 * What a user can do in a conversation:
 * - `new`: nobody has written yet
 * - `accepted`: both can write
 * - `waiting`: the other person hasn't accepted or declined. The user can keep writing
 * - `request`: the user has to accept or decline. Writing accepts
 * - `declined`: the other person declined, so the user can't write
 * - `declinedByMe`: writing reopens the conversation
 */
type ChatState = 'new' | 'accepted' | 'waiting' | 'request' | 'declined' | 'declinedByMe'

function findMemberWith(ctx: QueryCtx | MutationCtx, userId: string, otherId: string) {
  return ctx.db
    .query('conversationMembers')
    .withIndex('by_user_and_other', q => q.eq('userId', userId).eq('otherId', otherId))
    .first()
}

/** The user's side of a conversation, or null when they aren't in it. */
function findMember(ctx: QueryCtx | MutationCtx, conversation: Doc<'conversations'>, userId: string) {
  return ctx.db
    .query('conversationMembers')
    .withIndex('by_conversation_and_user', q => q.eq('conversationId', conversation._id).eq('userId', userId))
    .first()
}

/** The user, their conversation and their side of it. Throws when they aren't in it. */
async function requireMember(ctx: QueryCtx | MutationCtx, conversationId: Doc<'conversations'>['_id']) {
  const userId = await requireUserId(ctx)
  const conversation = await ctx.db.get('conversations', conversationId)
  const member = conversation && await findMember(ctx, conversation, userId)
  if (!member) throw new ConvexError({ code: 'NOT_FOUND' })
  return { userId, conversation, member }
}

/** The other person, and the conversation with them if there is one. Null when there is no such chat. */
async function findChat(ctx: QueryCtx | MutationCtx, userId: string, chat: Infer<typeof chatTarget>) {
  if ('handle' in chat) {
    const profile = await findProfileByHandle(ctx, chat.handle)
    if (!profile || profile.userId === userId) return null
    const member = await findMemberWith(ctx, userId, profile.userId)
    return { otherId: profile.userId, conversation: member && await ctx.db.get('conversations', member.conversationId), member }
  }
  const conversation = await ctx.db.get('conversations', chat.conversationId)
  const member = conversation && await findMember(ctx, conversation, userId)
  return member && { otherId: member.otherId, conversation, member }
}

function getState(conversation: Doc<'conversations'> | null, userId: string): ChatState {
  if (!conversation) return 'new'
  const { status, starterId } = conversation
  if (status === 'waiting') return starterId === userId ? 'waiting' : 'request'
  if (status === 'declined') return starterId === userId ? 'declined' : 'declinedByMe'
  return 'accepted'
}

/** Two people who become friends don't have to accept each other's messages. Doesn't undo a decline. */
export async function acceptWaitingConversation(ctx: MutationCtx, userId: string, otherId: string) {
  const member = await findMemberWith(ctx, userId, otherId)
  const conversation = member && await ctx.db.get('conversations', member.conversationId)
  if (conversation?.status === 'waiting') await ctx.db.patch('conversations', conversation._id, { status: 'accepted' })
}

/** The other person in a chat and what the user can do in it, or null when there is no such chat. */
export const getChat = query({
  args: { chat: chatTarget },
  handler: async (ctx, { chat }) => {
    const userId = await requireUserId(ctx)
    const found = await findChat(ctx, userId, chat)
    return found && {
      conversationId: found.conversation?._id ?? null,
      state: getState(found.conversation, userId),
      unreadCount: found.member?.unreadCount ?? 0,
      // Null when the account is gone
      person: await getPublicUser(ctx, found.otherId)
    }
  }
})

/** The user's conversations, with the latest message first. Leaves out those they declined. */
export const listConversations = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const userId = await requireUserId(ctx)
    const members = await ctx.db
      .query('conversationMembers')
      .withIndex('by_user_and_hidden_and_last_message_at', q => q.eq('userId', userId).eq('hidden', false))
      .order('desc')
      .paginate(paginationOpts)
    const page = await Promise.all(members.page.map(async ({ conversationId, otherId, lastMessageAt, unreadCount }) => {
      const lastMessage = await ctx.db
        .query('messages')
        .withIndex('by_conversation', q => q.eq('conversationId', conversationId))
        .order('desc')
        .first()
      return {
        conversationId,
        person: await getPublicUser(ctx, otherId),
        text: lastMessage?.text ?? '',
        isMine: lastMessage?.authorId === userId,
        lastMessageAt,
        unreadCount
      }
    }))
    return { ...members, page }
  }
})

/** A conversation's messages, newest first. Only for the two people in it. */
export const listMessages = query({
  args: { conversationId: v.id('conversations'), paginationOpts: paginationOptsValidator },
  handler: async (ctx, { conversationId, paginationOpts }) => {
    const { userId } = await requireMember(ctx, conversationId)
    const messages = await ctx.db
      .query('messages')
      .withIndex('by_conversation', q => q.eq('conversationId', conversationId))
      .order('desc')
      .paginate(paginationOpts)
    return {
      ...messages,
      page: messages.page.map(({ _id, _creationTime, authorId, text }) => ({ _id, _creationTime, text, isMine: authorId === userId }))
    }
  }
})

/** How many messages the user hasn't read, as the chat button shows it: "99+" when there are too many to count. */
export const countUnread = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx)
    const members = await ctx.db
      .query('conversationMembers')
      .withIndex('by_user_and_unread_count', q => q.eq('userId', userId).gt('unreadCount', 0))
      // Each one has at least one unread message
      .take(MAX_COUNTED_UNREAD + 1)
    const count = members.reduce((total, member) => total + member.unreadCount, 0)
    return count > MAX_COUNTED_UNREAD ? `${MAX_COUNTED_UNREAD}+` : String(count)
  }
})

/** The status of a conversation once the user has written in it. Throws when they can't. */
function statusAfterWriting(conversation: Doc<'conversations'>, userId: string): Doc<'conversations'>['status'] {
  const state = getState(conversation, userId)
  if (state === 'declined') throw new ConvexError({ code: 'DECLINED' })
  // Answering a request accepts it, and the person who declined can change their mind
  return state === 'waiting' ? 'waiting' : 'accepted'
}

/** Starts a conversation. Friends already accepted each other. */
async function startConversation(ctx: MutationCtx, userId: string, otherId: string) {
  const conversationId = await ctx.db.insert('conversations', {
    starterId: userId,
    status: await areFriends(ctx, userId, otherId) ? 'accepted' : 'waiting'
  })
  for (const [from, to] of [[userId, otherId], [otherId, userId]] as const) {
    await ctx.db.insert('conversationMembers', {
      conversationId, userId: from, otherId: to, hidden: false, lastMessageAt: 0, unreadCount: 0
    })
  }
  return conversationId
}

/** Tells the other person's phones about a message, without its text, which others could read on a locked phone. */
async function pushMessage(ctx: MutationCtx, userId: string, theirs: Doc<'conversationMembers'>) {
  const conversation = await ctx.db.get('conversations', theirs.conversationId)
  // Until they accept the conversation, only the first message they haven't read
  if (conversation?.status === 'waiting' && theirs.unreadCount > 0) return
  const sender = await getPublicUser(ctx, userId)
  await sendPush(ctx, theirs.userId, {
    title: sender?.name ?? 'Juntô',
    body: 'Sent you a message',
    channelId: PUSH_CHANNELS.messages,
    // One notification for each conversation, however many messages it has
    tag: theirs.conversationId,
    data: { conversationId: theirs.conversationId }
  })
}

/** Writes to someone, which starts the conversation when there is none. Throws when they declined it. */
export const sendMessage = mutation({
  args: { chat: chatTarget, text: v.string() },
  handler: async (ctx, { chat, text }) => {
    const userId = await requireUserId(ctx)
    const trimmed = text.trim()
    if (!trimmed) throw new ConvexError({ code: 'TEXT_REQUIRED' })
    if (trimmed.length > MAX_MESSAGE_LENGTH) throw new ConvexError({ code: 'TOO_LONG' })

    const found = await findChat(ctx, userId, chat)
    if (!found || !await getPublicUser(ctx, found.otherId)) throw new ConvexError({ code: 'NOT_FOUND' })
    const { otherId, conversation } = found
    const status = conversation && statusAfterWriting(conversation, userId)

    const { ok } = await rateLimiter.limit(ctx, 'sendMessage', { key: userId })
    if (!ok) throw new ConvexError({ code: 'RATE_LIMITED' })

    if (conversation && status && status !== conversation.status) {
      await ctx.db.patch('conversations', conversation._id, { status })
    }
    const conversationId = conversation?._id ?? await startConversation(ctx, userId, otherId)

    await ctx.db.insert('messages', { conversationId, authorId: userId, text: trimmed })
    const lastMessageAt = Date.now()
    const mine = await findMemberWith(ctx, userId, otherId)
    const theirs = await findMemberWith(ctx, otherId, userId)
    // The user has read what they answer
    if (mine) await ctx.db.patch('conversationMembers', mine._id, { hidden: false, lastMessageAt, unreadCount: 0 })
    if (theirs) {
      await ctx.db.patch('conversationMembers', theirs._id, { lastMessageAt, unreadCount: theirs.unreadCount + 1 })
      await pushMessage(ctx, userId, theirs)
    }
  }
})

/** Lets the person who started a conversation keep writing in it. */
export const acceptConversation = mutation({
  args: { conversationId: v.id('conversations') },
  handler: async (ctx, { conversationId }) => {
    const { userId, conversation } = await requireMember(ctx, conversationId)
    // It may already be answered, for example in another tab
    if (getState(conversation, userId) !== 'request') return
    await ctx.db.patch('conversations', conversationId, { status: 'accepted' })
  }
})

/** Hides a conversation from the user, and stops the person who started it from writing. They are told. */
export const declineConversation = mutation({
  args: { conversationId: v.id('conversations') },
  handler: async (ctx, { conversationId }) => {
    const { userId, conversation, member } = await requireMember(ctx, conversationId)
    if (getState(conversation, userId) !== 'request') return
    await ctx.db.patch('conversations', conversationId, { status: 'declined' })
    await ctx.db.patch('conversationMembers', member._id, { hidden: true, unreadCount: 0 })
  }
})

/** Marks a conversation's messages as read. The other person isn't told. */
export const markRead = mutation({
  args: { conversationId: v.id('conversations') },
  handler: async (ctx, { conversationId }) => {
    const { member } = await requireMember(ctx, conversationId)
    if (member.unreadCount) await ctx.db.patch('conversationMembers', member._id, { unreadCount: 0 })
  }
})
