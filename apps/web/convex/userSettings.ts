import type { GenericMutationCtx, PaginationResult } from 'convex/server'
import type { DataModel } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'
import { v } from 'convex/values'
import { components, internal } from './_generated/api'
import { internalMutation } from './_generated/server'

// What every new user starts with. To change one user's, edit their userSettings document
const DEFAULT_USER_SETTINGS = { maxPods: 10 }

const BACKFILL_BATCH_SIZE = 100

function findUserSettings(ctx: QueryCtx | MutationCtx, userId: string) {
  return ctx.db
    .query('userSettings')
    .withIndex('by_user', q => q.eq('userId', userId))
    .first()
}

/** The user's settings, or the defaults when they have no document. */
export async function getUserSettings(ctx: QueryCtx | MutationCtx, userId: string) {
  return await findUserSettings(ctx, userId) ?? DEFAULT_USER_SETTINGS
}

export async function createUserSettings(ctx: GenericMutationCtx<DataModel>, userId: string) {
  await ctx.db.insert('userSettings', { userId, ...DEFAULT_USER_SETTINGS })
}

/** Creates the settings of users who signed up before settings existed. Run by hand, once per deployment. */
export const backfill = internalMutation({
  args: { cursor: v.optional(v.string()) },
  handler: async (ctx, { cursor }) => {
    const users: PaginationResult<{ _id: string }> = await ctx.runQuery(components.betterAuth.adapter.findMany, {
      model: 'user',
      paginationOpts: { cursor: cursor ?? null, numItems: BACKFILL_BATCH_SIZE }
    })
    for (const { _id } of users.page) {
      if (!await findUserSettings(ctx, _id)) await createUserSettings(ctx, _id)
    }
    if (!users.isDone) await ctx.scheduler.runAfter(0, internal.userSettings.backfill, { cursor: users.continueCursor })
  }
})
