import type { Infer } from 'convex/values'
import type { Doc, Id } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'
import { paginationOptsValidator } from 'convex/server'
import { ConvexError, v } from 'convex/values'
import { internal } from './_generated/api'
import { internalMutation, mutation, query } from './_generated/server'
import { checkUploadedImage, deleteFile, findPodImage, updatePodImageUse } from './images'
import { markdownExcerpt } from './markdown'
import { notifyJoin, notifyJoinRequest } from './notify'
import {
  DEFAULT_MAX_PARTICIPANTS,
  DEFAULT_POD_TITLE,
  hasMarkdownContent,
  isCustomPodTitle,
  isValidMaxParticipants,
  MAX_JOIN_MESSAGE_LENGTH,
  MAX_MAX_PARTICIPANTS,
  MAX_PODS_PER_LOAD,
  MAX_TAG_LENGTH,
  MAX_TAGS,
  normalizeTag
} from './podRules'
import { isPodFull, podSearchFields } from './searchText'
import { getUserSettings } from './userSettings'

const MAX_TITLE_LENGTH = 100
const MAX_DESCRIPTION_LENGTH = 20_000

// Leaves time to undo, or to paste an image that was cut
const UNUSED_IMAGE_LIFETIME = 24 * 60 * 60 * 1000
export const CLEANUP_BATCH_SIZE = 100

/** The user's ID, or null for visitors who aren't logged in. */
async function getUserId(ctx: QueryCtx | MutationCtx) {
  return (await ctx.auth.getUserIdentity())?.subject ?? null
}

export async function requireUserId(ctx: QueryCtx | MutationCtx) {
  const userId = await getUserId(ctx)
  if (!userId) throw new ConvexError({ code: 'UNAUTHENTICATED' })
  return userId
}

/** The user's own pod or draft, or null. `podId` comes from the URL, so it can be any string. */
async function findOwnPodOrDraft(ctx: QueryCtx | MutationCtx, podId: string) {
  const userId = await requireUserId(ctx)
  const id = ctx.db.normalizeId('pods', podId)
  const pod = id && await ctx.db.get('pods', id)
  return pod && pod.ownerId === userId ? pod : null
}

/** The user's own draft, or null. */
async function findDraft(ctx: QueryCtx | MutationCtx, podId: string) {
  const pod = await findOwnPodOrDraft(ctx, podId)
  return pod?.status === 'draft' ? pod : null
}

/** An active pod, or null. `podId` comes from the URL, so it can be any string. */
export async function findActivePod(ctx: QueryCtx | MutationCtx, podId: string) {
  const id = ctx.db.normalizeId('pods', podId)
  const pod = id && await ctx.db.get('pods', id)
  return pod && pod.status === 'active' ? pod : null
}

/** The user's podMembers document, or null. The owner has none. */
export function findMember(ctx: QueryCtx | MutationCtx, podId: Id<'pods'>, userId: string) {
  return ctx.db
    .query('podMembers')
    .withIndex('by_pod_and_user', q => q.eq('podId', podId).eq('userId', userId))
    .first()
}

export async function isParticipant(ctx: QueryCtx | MutationCtx, pod: Doc<'pods'>, userId: string) {
  return pod.ownerId === userId || await findMember(ctx, pod._id, userId) !== null
}

/** Whether the user can delete other people's posts in the pod: its owner and moderators can. */
export async function canModerate(ctx: QueryCtx | MutationCtx, pod: Doc<'pods'>, userId: string) {
  return pod.ownerId === userId || (await findMember(ctx, pod._id, userId))?.isModerator === true
}

/** Whether the user can create invites to the pod: its owner and moderators can. */
export const canInvite = canModerate

/** Whether the user can let people who asked to join into the pod: its owner and moderators can. */
export const canAcceptJoins = canModerate

/** The user's request to join the pod, or null when they aren't waiting to be let in. */
export function findJoinRequest(ctx: QueryCtx | MutationCtx, podId: Id<'pods'>, userId: string) {
  return ctx.db
    .query('podJoinRequests')
    .withIndex('by_pod_and_user', q => q.eq('podId', podId).eq('userId', userId))
    .first()
}

/** An invite to the pod that still works, or null. `code` comes from the URL, so it can be any string. */
export async function findInvite(ctx: QueryCtx | MutationCtx, pod: Doc<'pods'>, code: string) {
  const invite = await ctx.db
    .query('podInvites')
    .withIndex('by_code', q => q.eq('code', code))
    .first()
  return invite && invite.podId === pod._id && await canInvite(ctx, pod, invite.creatorId) ? invite : null
}

/** The pod's reusable invite, or null. It may no longer work: see findInvite. */
export function findReusableInvite(ctx: QueryCtx | MutationCtx, podId: Id<'pods'>) {
  return ctx.db
    .query('podInvites')
    .withIndex('by_pod_and_reusable', q => q.eq('podId', podId).eq('reusable', true))
    .first()
}

/** A user's pods with this status, newest first. */
export function ownPods(ctx: QueryCtx | MutationCtx, ownerId: string, status: Doc<'pods'>['status']) {
  return ctx.db
    .query('pods')
    .withIndex('by_owner_and_status', q => q.eq('ownerId', ownerId).eq('status', status))
    .order('desc')
}

export function participation(pod: Doc<'pods'>) {
  return {
    participants: pod.participantCount ?? 1,
    maxParticipants: pod.maxParticipants ?? DEFAULT_MAX_PARTICIPANTS
  }
}

/** What a list of active pods shows. Leaves out the owner's ID. */
export function toListItem(pod: Doc<'pods'>) {
  return {
    _id: pod._id,
    title: pod.title,
    image: pod.image ?? null,
    excerpt: markdownExcerpt(pod.description),
    tags: pod.tags ?? [],
    ...participation(pod)
  }
}

export function podImages(ctx: MutationCtx, podId: Id<'pods'>) {
  return ctx.db.query('podImages').withIndex('by_pod_and_url', q => q.eq('podId', podId))
}

export async function deleteImage(ctx: MutationCtx, image: Doc<'podImages'>) {
  await deleteFile(ctx, image.storageId)
  await ctx.db.delete('podImages', image._id)
}

/** Throws when the user already has as many active pods as their settings allow. */
async function requirePodSlot(ctx: QueryCtx | MutationCtx, userId: string) {
  const { maxPods } = await getUserSettings(ctx, userId)
  const activePods = await ownPods(ctx, userId, 'active').take(maxPods)
  if (activePods.length >= maxPods) throw new ConvexError({ code: 'POD_LIMIT_REACHED' })
}

export const createDraft = mutation({
  args: {},
  handler: async (ctx) => {
    const ownerId = await requireUserId(ctx)
    await requirePodSlot(ctx, ownerId)
    const latest = await ownPods(ctx, ownerId, 'draft').first()
    // Opening the create page repeatedly shouldn't pile up blank drafts
    const isBlank = latest && !isCustomPodTitle(latest.title) && !latest.image && !latest.description && !latest.joinMessage && !latest.tags?.length
      && (latest.maxParticipants ?? DEFAULT_MAX_PARTICIPANTS) === DEFAULT_MAX_PARTICIPANTS
    if (isBlank) return latest._id

    return await ctx.db.insert('pods', { ownerId, status: 'draft', title: DEFAULT_POD_TITLE, description: '' })
  }
})

/** What the create page starts with. Throws when the user has no room for another pod. */
export const getDraft = query({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const draft = await findDraft(ctx, podId)
    if (draft) await requirePodSlot(ctx, draft.ownerId)
    return draft && {
      title: draft.title,
      image: draft.image ?? null,
      description: draft.description,
      joinMessage: draft.joinMessage ?? '',
      tags: draft.tags ?? [],
      maxParticipants: draft.maxParticipants ?? DEFAULT_MAX_PARTICIPANTS
    }
  }
})

export const listDrafts = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const drafts = await ownPods(ctx, await requireUserId(ctx), 'draft').paginate(paginationOpts)
    return { ...drafts, page: drafts.page.map(({ _id, title }) => ({ _id, title })) }
  }
})

/** The active pods the user created. */
export const listMyPods = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const pods = await ownPods(ctx, await requireUserId(ctx), 'active').paginate(paginationOpts)
    return { ...pods, page: pods.page.map(toListItem) }
  }
})

/** The pods the user joined, last joined first. Doesn't include the ones they created. */
export const listJoinedPods = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const userId = await requireUserId(ctx)
    const memberships = await ctx.db
      .query('podMembers')
      .withIndex('by_user', q => q.eq('userId', userId))
      .order('desc')
      .paginate(paginationOpts)
    const pods = await Promise.all(memberships.page.map(({ podId }) => ctx.db.get('pods', podId)))
    return { ...memberships, page: pods.filter(pod => pod !== null).map(toListItem) }
  }
})

/** The active pods the user created, then the ones they joined, in the order of listMyPods and listJoinedPods. */
export const listAllMyPods = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const userId = await requireUserId(ctx)
    const memberships = await ctx.db
      .query('podMembers')
      .withIndex('by_user', q => q.eq('userId', userId))
      .order('desc')
      .paginate(paginationOpts)
    const joined = await Promise.all(memberships.page.map(({ podId }) => ctx.db.get('pods', podId)))
    // All of them go on the first page, which can be longer than asked. There are few: see maxPods in userSettings
    const created = paginationOpts.cursor === null ? await ownPods(ctx, userId, 'active').collect() : []
    const pods = [...created, ...joined.filter(pod => pod !== null)]
    return { ...memberships, page: pods.map(pod => ({ ...toListItem(pod), isOwner: pod.ownerId === userId })) }
  }
})

/** Everyone's active pods with room for more people, newest first. Public: visitors who aren't logged in see them too. */
export const listActivePods = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const pods = await ctx.db
      .query('pods')
      .withIndex('by_status_and_full', q => q.eq('status', 'active').eq('isFull', false))
      .order('desc')
      .paginate({ ...paginationOpts, numItems: Math.min(paginationOpts.numItems, MAX_PODS_PER_LOAD) })
    return { ...pods, page: pods.page.map(toListItem) }
  }
})

/**
 * The pods of listActivePods that the user can ask to join: without those they are
 * in, or already asked to join. Pages can have fewer pods than asked, or none.
 */
export const listJoinablePods = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const userId = await requireUserId(ctx)
    const pods = await ctx.db
      .query('pods')
      .withIndex('by_status_and_full', q => q.eq('status', 'active').eq('isFull', false))
      .order('desc')
      .paginate(paginationOpts)
    const page = await Promise.all(pods.page.map(async (pod) => {
      const [joined, request] = await Promise.all([isParticipant(ctx, pod, userId), findJoinRequest(ctx, pod._id, userId)])
      return joined || request ? null : toListItem(pod)
    }))
    return { ...pods, page: page.filter(pod => pod !== null) }
  }
})

/** What a pod's about page shows, or null when there is no such active pod. Public: visitors who aren't logged in see it too. */
export const getPod = query({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const userId = await getUserId(ctx)
    const pod = await findActivePod(ctx, podId)
    return pod && {
      title: pod.title,
      image: pod.image ?? null,
      description: pod.description,
      joinMessage: pod.joinMessage ?? '',
      tags: pod.tags ?? [],
      ...participation(pod),
      joined: userId !== null && await isParticipant(ctx, pod, userId),
      // Whether the user is waiting to be let in
      requested: userId !== null && await findJoinRequest(ctx, pod._id, userId) !== null,
      isOwner: pod.ownerId === userId,
      canInvite: userId !== null && await canInvite(ctx, pod, userId),
      canAcceptJoins: userId !== null && await canAcceptJoins(ctx, pod, userId)
    }
  }
})

/** Puts someone who isn't in the pod yet in it. Throws when it already has `limit` participants. */
export async function addMember(ctx: MutationCtx, pod: Doc<'pods'>, userId: string, limit: number) {
  const { participants, maxParticipants } = participation(pod)
  if (participants >= limit) throw new ConvexError({ code: 'POD_FULL' })
  await ctx.db.insert('podMembers', { podId: pod._id, userId })
  const size = { participantCount: participants + 1, maxParticipants: Math.max(maxParticipants, participants + 1) }
  await ctx.db.patch('pods', pod._id, { ...size, isFull: isPodFull(size) })
  const request = await findJoinRequest(ctx, pod._id, userId)
  if (request) await ctx.db.delete('podJoinRequests', request._id)
  await notifyJoin(ctx, pod, userId)
}

/**
 * Asks to join an active pod, or joins it at once with an invite. Does nothing
 * for someone who is already in it, or already asked. An invite for one person
 * makes room in a full pod, up to MAX_MAX_PARTICIPANTS, and is used up. A reusable
 * one does neither. The message is for those who can accept the request, so it
 * isn't kept when joining at once.
 */
export const joinPod = mutation({
  args: { podId: v.string(), inviteCode: v.optional(v.string()), message: v.optional(v.string()) },
  handler: async (ctx, { podId, inviteCode, message = '' }) => {
    const userId = await requireUserId(ctx)
    const pod = await findActivePod(ctx, podId)
    if (!pod) throw new ConvexError({ code: 'NOT_FOUND' })
    if (await isParticipant(ctx, pod, userId)) return

    // Without a working invite they can still ask like anyone else
    const invite = inviteCode ? await findInvite(ctx, pod, inviteCode) : null
    if (invite) {
      await addMember(ctx, pod, userId, invite.reusable ? participation(pod).maxParticipants : MAX_MAX_PARTICIPANTS)
      if (!invite.reusable) await ctx.db.delete('podInvites', invite._id)
      return
    }
    if (await findJoinRequest(ctx, pod._id, userId)) return
    if (message.length > MAX_JOIN_MESSAGE_LENGTH) throw new ConvexError({ code: 'TOO_LONG' })
    const { participants, maxParticipants } = participation(pod)
    if (participants >= maxParticipants) throw new ConvexError({ code: 'POD_FULL' })
    await ctx.db.insert('podJoinRequests', { podId: pod._id, userId, message: message.trim() || undefined })
    await notifyJoinRequest(ctx, pod, userId)
  }
})

export const podDetailsValidator = v.object({
  title: v.string(),
  image: v.union(v.string(), v.null()),
  description: v.string(),
  // Empty for none
  joinMessage: v.string(),
  tags: v.array(v.string()),
  maxParticipants: v.number()
})

/** Saves what the pod form contains, and keeps track of which images the pod uses. */
export async function saveDetails(ctx: MutationCtx, pod: Doc<'pods'>, details: Infer<typeof podDetailsValidator>) {
  const { title, image: podImage, description, joinMessage, maxParticipants } = details
  if (title.length > MAX_TITLE_LENGTH || description.length > MAX_DESCRIPTION_LENGTH || joinMessage.length > MAX_JOIN_MESSAGE_LENGTH) {
    throw new ConvexError({ code: 'TOO_LONG' })
  }
  if (!isValidMaxParticipants(maxParticipants)) throw new ConvexError({ code: 'INVALID_MAX_PARTICIPANTS' })
  const tags = [...new Set(details.tags.map(normalizeTag))].filter(tag => tag !== '')
  if (tags.length > MAX_TAGS || tags.some(tag => tag.length > MAX_TAG_LENGTH)) throw new ConvexError({ code: 'INVALID_TAGS' })
  const changes = { title, image: podImage ?? undefined, description, joinMessage: joinMessage.trim() || undefined, tags, maxParticipants }
  await ctx.db.patch('pods', pod._id, {
    ...changes,
    // Drafts can't be found, and are saved often
    ...pod.status === 'active' && podSearchFields({ ...pod, ...changes })
  })

  const podImageChanged = podImage !== (pod.image ?? null)
  if (!podImageChanged && description === pod.description) return
  // Only files uploaded to this pod, not any URL
  if (podImageChanged && podImage !== null && !await findPodImage(ctx, pod._id, podImage)) {
    throw new ConvexError({ code: 'INVALID_IMAGE' })
  }
  await updatePodImageUse(ctx, pod, { ...pod, ...changes })
}

/** Throws when an active pod can't have this title, description and tags. */
export function requireCompleteDetails({ title, description, tags = [] }: Pick<Doc<'pods'>, 'title' | 'description' | 'tags'>) {
  if (!isCustomPodTitle(title)) throw new ConvexError({ code: 'TITLE_REQUIRED' })
  if (!hasMarkdownContent(description)) throw new ConvexError({ code: 'DESCRIPTION_REQUIRED' })
  if (!tags.some(tag => normalizeTag(tag) !== '')) throw new ConvexError({ code: 'TAGS_REQUIRED' })
}

export const updateDraft = mutation({
  args: { podId: v.string(), ...podDetailsValidator.fields },
  handler: async (ctx, { podId, ...details }) => {
    const draft = await findDraft(ctx, podId)
    if (!draft) throw new ConvexError({ code: 'NOT_FOUND' })
    await saveDetails(ctx, draft, details)
  }
})

/** Turns a draft into an active pod. */
export const submitDraft = mutation({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const draft = await findDraft(ctx, podId)
    if (!draft) throw new ConvexError({ code: 'NOT_FOUND' })
    requireCompleteDetails(draft)
    // The create page checks this too, but several drafts can be open at once
    await requirePodSlot(ctx, draft.ownerId)
    const title = draft.title.trim()
    await ctx.db.patch('pods', draft._id, { status: 'active', title, ...podSearchFields({ ...draft, title }) })
  }
})

export const deleteDraft = mutation({
  args: { podId: v.string() },
  handler: async (ctx, { podId }) => {
    const draft = await findDraft(ctx, podId)
    // It may already be deleted, for example in another tab
    if (!draft) return
    for await (const image of podImages(ctx, draft._id)) await deleteImage(ctx, image)
    await ctx.db.delete('pods', draft._id)
  }
})

export const generateImageUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireUserId(ctx)
    return await ctx.storage.generateUploadUrl()
  }
})

/** The user's own pod or draft, or an active pod they are in, or null. */
async function findPodToUploadTo(ctx: MutationCtx, podId: string) {
  const userId = await requireUserId(ctx)
  const ownPod = await findOwnPodOrDraft(ctx, podId)
  if (ownPod) return ownPod
  const pod = await findActivePod(ctx, podId)
  return pod && await isParticipant(ctx, pod, userId) ? pod : null
}

/** Adds an uploaded file to the user's draft, or to a pod they are in, and returns its public URL, or null after deleting a file that isn't allowed. */
export const saveImage = mutation({
  args: { podId: v.string(), storageId: v.id('_storage') },
  handler: async (ctx, { podId, storageId }) => {
    const pod = await findPodToUploadTo(ctx, podId)
    const url = await checkUploadedImage(ctx, storageId)
    if (!url) return null
    if (!pod) {
      await deleteFile(ctx, storageId)
      return null
    }
    // Unused until a save of the pod, a post or a comment contains it
    await ctx.db.insert('podImages', { podId: pod._id, storageId, url, unusedSince: Date.now() })
    return url
  }
})

/** Deletes images that nothing in their pod has used for a while, or ever. Runs daily (crons.ts). */
export const deleteUnusedImages = internalMutation({
  args: {},
  handler: async (ctx) => {
    const images = await ctx.db
      .query('podImages')
      // Images in use have no unusedSince, which sorts before every number
      .withIndex('by_unused_since', q => q.gt('unusedSince', 0).lt('unusedSince', Date.now() - UNUSED_IMAGE_LIFETIME))
      .take(CLEANUP_BATCH_SIZE)
    for (const image of images) await deleteImage(ctx, image)
    if (images.length === CLEANUP_BATCH_SIZE) await ctx.scheduler.runAfter(0, internal.pods.deleteUnusedImages, {})
  }
})
