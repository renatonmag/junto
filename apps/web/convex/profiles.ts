import type { GenericMutationCtx, PaginationResult } from 'convex/server'
import type { DataModel } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'
import { paginationOptsValidator } from 'convex/server'
import { ConvexError, v } from 'convex/values'
import { components, internal } from './_generated/api'
import { internalMutation, mutation, query } from './_generated/server'
import { authComponent } from './auth'
import { checkUploadedImage, deleteFile } from './images'
import { ownPods, requireUserId, toListItem } from './pods'
import { isValidHandle, MAX_HANDLE_LENGTH, MAX_NAME_LENGTH, normalizeHandle } from './profileRules'

const MIN_HANDLE_DIGITS = 4

const BACKFILL_BATCH_SIZE = 100

// Letters that Unicode doesn't split into a plain letter and an accent
const PLAIN_LETTERS: Record<string, string> = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', đ: 'd', ð: 'd', ł: 'l', þ: 'th', ı: 'i' }

export function findProfile(ctx: QueryCtx | MutationCtx, userId: string) {
  return ctx.db
    .query('userProfiles')
    .withIndex('by_user', q => q.eq('userId', userId))
    .first()
}

/** The profile with this handle, or null. `handle` comes from the URL, so it can be any string. */
export function findProfileByHandle(ctx: QueryCtx | MutationCtx, handle: string) {
  return ctx.db
    .query('userProfiles')
    .withIndex('by_handle', q => q.eq('handle', normalizeHandle(handle)))
    .first()
}

/** What others can see about a user, or null when the account is gone. Leaves out private fields, such as the email. */
export async function getPublicUser(ctx: QueryCtx | MutationCtx, userId: string) {
  const user = await authComponent.getAnyUserById(ctx, userId)
  if (!user) return null
  const profile = await findProfile(ctx, userId)
  // The handle is null when they signed up before profiles existed
  return { name: user.name, image: user.image ?? null, handle: profile?.handle ?? null }
}

/** The public users with these IDs, which can repeat, by ID. */
export async function getPublicUsers(ctx: QueryCtx | MutationCtx, userIds: string[]) {
  return new Map(await Promise.all([...new Set(userIds)].map(async id => [id, await getPublicUser(ctx, id)] as const)))
}

/** Whether nobody else has this normalized handle. In a mutation this can't race: Convex mutations are serializable. */
async function isAvailable(ctx: QueryCtx | MutationCtx, handle: string, userId: string) {
  const profile = await findProfileByHandle(ctx, handle)
  return !profile || profile.userId === userId
}

/** Splits "Ana Maria Souza" into "Ana" and "Maria Souza". The user can correct it. */
function splitName(name: string) {
  const [firstName = '', ...rest] = name.trim().split(/\s+/)
  return { firstName, lastName: rest.join(' ') }
}

function toHandleText(text: string) {
  return text
    .toLowerCase()
    .replace(/[ßæœøđðłþı]/g, letter => PLAIN_LETTERS[letter]!)
    .normalize('NFD')
    .replace(/[^a-z0-9]/g, '')
}

/** An unused handle such as "anasouza4821": the first name, the last surname and random digits. */
async function generateHandle(ctx: MutationCtx, userId: string, firstName: string, lastName: string) {
  // Names without any Latin letter leave nothing to use
  const base = toHandleText(firstName + (lastName.split(' ').at(-1) ?? '')) || 'user'
  // One more digit after each taken handle, so this always finds one
  for (let digits = MIN_HANDLE_DIGITS; ; digits++) {
    const smallest = 10 ** (digits - 1)
    const number = smallest + Math.floor(Math.random() * 9 * smallest)
    const handle = `${base.slice(0, MAX_HANDLE_LENGTH - digits)}${number}`
    if (await isAvailable(ctx, handle, userId)) return handle
  }
}

/** Gives a user a profile to confirm, with a generated handle. `tourPending` is for those who are signing up now. */
export async function createProfile(ctx: GenericMutationCtx<DataModel>, user: { _id: string, name: string }, tourPending?: boolean) {
  const { firstName, lastName } = splitName(user.name)
  const handle = await generateHandle(ctx, user._id, firstName, lastName)
  await ctx.db.insert('userProfiles', { userId: user._id, firstName, lastName, handle, confirmed: false, tourPending })
}

/** The user's own profile, or null when they signed up before profiles existed. */
export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    const profile = await findProfile(ctx, await requireUserId(ctx))
    return profile && {
      firstName: profile.firstName,
      lastName: profile.lastName,
      handle: profile.handle,
      confirmed: profile.confirmed,
      tourPending: profile.tourPending ?? false
    }
  }
})

/** What a profile page shows about its user, or null when nobody has this handle. Public: visitors who aren't logged in see it too. */
export const getProfile = query({
  args: { handle: v.string() },
  handler: async (ctx, { handle }) => {
    const profile = await findProfileByHandle(ctx, handle)
    const user = profile && await authComponent.getAnyUserById(ctx, profile.userId)
    // Leaves out private fields, such as the email. Null when the account is gone
    return profile && user && {
      name: `${profile.firstName} ${profile.lastName}`.trim(),
      image: user.image ?? null,
      handle: profile.handle,
      friendCount: profile.friendCount ?? 0
    }
  }
})

/** The active pods created by the user with this handle, newest first. Public, like the profile page. */
export const listProfilePods = query({
  args: { handle: v.string(), paginationOpts: paginationOptsValidator },
  handler: async (ctx, { handle, paginationOpts }) => {
    const profile = await findProfileByHandle(ctx, handle)
    if (!profile) return { page: [], isDone: true, continueCursor: '' }
    const pods = await ownPods(ctx, profile.userId, 'active').paginate(paginationOpts)
    return { ...pods, page: pods.page.map(toListItem) }
  }
})

/** Whether the user could take this handle. True for the one they have. */
export const isHandleAvailable = query({
  args: { handle: v.string() },
  handler: async (ctx, { handle }) => {
    const userId = await requireUserId(ctx)
    const normalized = normalizeHandle(handle)
    return isValidHandle(normalized) && await isAvailable(ctx, normalized, userId)
  }
})

/** Saves the user's own profile, and marks it as confirmed. */
export const saveMyProfile = mutation({
  args: { firstName: v.string(), lastName: v.string(), handle: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx)
    const profile = await findProfile(ctx, userId)
    if (!profile) throw new ConvexError({ code: 'NOT_FOUND' })

    const firstName = args.firstName.trim()
    const lastName = args.lastName.trim()
    const handle = normalizeHandle(args.handle)
    if (!firstName) throw new ConvexError({ code: 'NAME_REQUIRED' })
    if (firstName.length > MAX_NAME_LENGTH || lastName.length > MAX_NAME_LENGTH) throw new ConvexError({ code: 'TOO_LONG' })
    if (!isValidHandle(handle)) throw new ConvexError({ code: 'INVALID_HANDLE' })
    // The dialog checks this too, but someone else can take it in between
    if (!await isAvailable(ctx, handle, userId)) throw new ConvexError({ code: 'HANDLE_TAKEN' })

    await ctx.db.patch('userProfiles', profile._id, { firstName, lastName, handle, confirmed: true })
    // Better Auth's own name is what the rest of the app shows
    await ctx.runMutation(components.betterAuth.adapter.updateOne, {
      input: {
        model: 'user',
        where: [{ field: '_id', value: userId }],
        update: { name: `${firstName} ${lastName}`.trim(), updatedAt: Date.now() }
      }
    })
  }
})

/** Sets the user's own picture to an uploaded file, or removes it. Returns false after deleting a file that isn't allowed. */
export const saveMyImage = mutation({
  args: { storageId: v.union(v.id('_storage'), v.null()) },
  handler: async (ctx, { storageId }) => {
    const userId = await requireUserId(ctx)
    const profile = await findProfile(ctx, userId)
    if (!profile) throw new ConvexError({ code: 'NOT_FOUND' })

    const image = storageId && await checkUploadedImage(ctx, storageId)
    if (storageId && !image) return false

    if (profile.imageStorageId) await deleteFile(ctx, profile.imageStorageId)
    await ctx.db.patch('userProfiles', profile._id, { imageStorageId: storageId ?? undefined })
    // Better Auth's own image is what the rest of the app shows
    await ctx.runMutation(components.betterAuth.adapter.updateOne, {
      input: {
        model: 'user',
        where: [{ field: '_id', value: userId }],
        update: { image, updatedAt: Date.now() }
      }
    })
    return true
  }
})

/** Creates the profiles of users who signed up before profiles existed. Run by hand, once per deployment. */
export const backfill = internalMutation({
  args: { cursor: v.optional(v.string()) },
  handler: async (ctx, { cursor }) => {
    const users: PaginationResult<{ _id: string, name: string }> = await ctx.runQuery(components.betterAuth.adapter.findMany, {
      model: 'user',
      paginationOpts: { cursor: cursor ?? null, numItems: BACKFILL_BATCH_SIZE }
    })
    for (const user of users.page) {
      if (!await findProfile(ctx, user._id)) await createProfile(ctx, user)
    }
    if (!users.isDone) await ctx.scheduler.runAfter(0, internal.profiles.backfill, { cursor: users.continueCursor })
  }
})
