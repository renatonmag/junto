import type { MutationCtx } from './_generated/server'
import { v } from 'convex/values'
import type { Infer } from 'convex/values'
import { internal } from './_generated/api'
import { internalAction, internalMutation, mutation } from './_generated/server'
import { requireUserId } from './pods'
import { chunk, findDeadTokens, findReceiptIds, isPushToken, MAX_MESSAGES, pushMessage } from './pushRules'

// Push notifications to the mobile app, through Expo's push service

// The oldest phone stops getting them when someone uses more
const MAX_TOKENS = 10

const MAX_ATTEMPTS = 3
const RETRY_DELAY = 30 * 1000

// How long Expo says to wait before asking whether they were delivered
const RECEIPT_DELAY = 15 * 60 * 1000

const EXPO_URL = 'https://exp.host/--/api/v2/push'

function findToken(ctx: MutationCtx, token: string) {
  return ctx.db.query('pushTokens').withIndex('by_token', q => q.eq('token', token)).first()
}

function listTokens(ctx: MutationCtx, userId: string) {
  // Never many: see MAX_TOKENS
  return ctx.db.query('pushTokens').withIndex('by_user', q => q.eq('userId', userId)).collect()
}

/** Sends the user's push notifications to this phone, and no longer those of whoever used it before. */
export const saveToken = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const userId = await requireUserId(ctx)
    if (!isPushToken(token)) return
    const saved = await findToken(ctx, token)
    if (saved?.userId === userId) return
    if (saved) await ctx.db.delete('pushTokens', saved._id)
    const tokens = await listTokens(ctx, userId)
    for (const old of tokens.slice(0, Math.max(0, tokens.length + 1 - MAX_TOKENS))) await ctx.db.delete('pushTokens', old._id)
    await ctx.db.insert('pushTokens', { userId, token })
  }
})

/** Stops sending the user's push notifications to this phone, when they log out. */
export const deleteToken = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const userId = await requireUserId(ctx)
    const saved = await findToken(ctx, token)
    if (saved?.userId === userId) await ctx.db.delete('pushTokens', saved._id)
  }
})

/** Sends a push notification to all of a user's phones, once the mutation is done. */
export async function sendPush(ctx: MutationCtx, userId: string, message: Infer<typeof pushMessage>) {
  const tokens = await listTokens(ctx, userId)
  if (!tokens.length) return
  await ctx.scheduler.runAfter(0, internal.push.deliver, { tokens: tokens.map(({ token }) => token), message, attempt: 1 })
}

function post(path: string, body: unknown) {
  return fetch(`${EXPO_URL}/${path}`, {
    method: 'POST',
    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
}

export const deliver = internalAction({
  args: { tokens: v.array(v.string()), message: pushMessage, attempt: v.number() },
  handler: async (ctx, { tokens, message, attempt }) => {
    for (const batch of chunk(tokens, MAX_MESSAGES)) {
      const response = await post('send', batch.map(to => ({ to, priority: 'high', sound: 'default', ...message })))
      if (!response.ok) {
        // Only when Expo is busy or down. The same message would fail again for any other reason
        if ((response.status === 429 || response.status >= 500) && attempt < MAX_ATTEMPTS) {
          await ctx.scheduler.runAfter(RETRY_DELAY * attempt, internal.push.deliver, { tokens: batch, message, attempt: attempt + 1 })
        } else {
          console.error(`Expo refused a push notification: ${response.status}`)
        }
        continue
      }
      // In the order of the tokens
      const { data } = await response.json()
      const dead = findDeadTokens(batch, data)
      if (dead.length) await ctx.runMutation(internal.push.deleteDeadTokens, { tokens: dead })
      const receipts = findReceiptIds(batch, data)
      if (receipts.length) await ctx.scheduler.runAfter(RECEIPT_DELAY, internal.push.checkReceipts, { receipts })
    }
  }
})

/** Google and Apple only tell later that the app was uninstalled from a phone. */
export const checkReceipts = internalAction({
  args: { receipts: v.array(v.object({ id: v.string(), token: v.string() })) },
  handler: async (ctx, { receipts }) => {
    const response = await post('getReceipts', { ids: receipts.map(({ id }) => id) })
    if (!response.ok) return
    const { data } = await response.json()
    const dead = findDeadTokens(receipts.map(({ token }) => token), receipts.map(({ id }) => data?.[id]))
    if (dead.length) await ctx.runMutation(internal.push.deleteDeadTokens, { tokens: dead })
  }
})

export const deleteDeadTokens = internalMutation({
  args: { tokens: v.array(v.string()) },
  handler: async (ctx, { tokens }) => {
    for (const token of tokens) {
      const saved = await findToken(ctx, token)
      if (saved) await ctx.db.delete('pushTokens', saved._id)
    }
  }
})
