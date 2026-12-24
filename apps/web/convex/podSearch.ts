import type { Doc } from './_generated/dataModel'
import { v } from 'convex/values'
import { internal } from './_generated/api'
import { internalMutation, query } from './_generated/server'
import { MAX_SEARCH_LENGTH } from './podRules'
import { requireUserId, toListItem } from './pods'
import { countMatches, podSearchFields, searchWords } from './searchText'

const MAX_RESULTS = 50
const BACKFILL_BATCH_SIZE = 50

/** Active pods with room for more people that match the text, best match first. */
export const searchPods = query({
  args: { text: v.string() },
  handler: async (ctx, { text }) => {
    await requireUserId(ctx)
    const words = searchWords(text.slice(0, MAX_SEARCH_LENGTH))
    if (!words.length) return []

    const search = words.join(' ')
    const [titleMatches, textMatches] = await Promise.all([
      ctx.db
        .query('pods')
        .withSearchIndex('search_title', q => q.search('searchTitle', search).eq('status', 'active').eq('isFull', false))
        .take(MAX_RESULTS),
      ctx.db
        .query('pods')
        .withSearchIndex('search_text', q => q.search('searchText', search).eq('status', 'active').eq('isFull', false))
        .take(MAX_RESULTS)
    ])

    const pods = new Map<string, Doc<'pods'>>([...titleMatches, ...textMatches].map(pod => [pod._id, pod]))
    // Pods with more of the words go first, and then those with more of them in the title or tags.
    // The sort keeps Convex's order, by relevance, for the rest
    return [...pods.values()]
      .map(pod => ({
        pod,
        matches: countMatches(pod.searchText ?? '', words),
        titleMatches: countMatches(pod.searchTitle ?? '', words)
      }))
      .sort((a, b) => b.matches - a.matches || b.titleMatches - a.titleMatches)
      .slice(0, MAX_RESULTS)
      .map(({ pod }) => toListItem(pod))
  }
})

/**
 * Makes active pods from before search existed appear in it and on the Discover page. Run it once per deployment:
 * `convex run podSearch:fillSearchFields`. Running it again does no harm.
 */
export const fillSearchFields = internalMutation({
  args: { cursor: v.optional(v.string()) },
  handler: async (ctx, { cursor }) => {
    const pods = await ctx.db
      .query('pods')
      .withIndex('by_status', q => q.eq('status', 'active'))
      .paginate({ cursor: cursor ?? null, numItems: BACKFILL_BATCH_SIZE })
    for (const pod of pods.page) await ctx.db.patch('pods', pod._id, podSearchFields(pod))
    if (!pods.isDone) await ctx.scheduler.runAfter(0, internal.podSearch.fillSearchFields, { cursor: pods.continueCursor })
  }
})
