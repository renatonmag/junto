import type { QueryCtx } from './_generated/server'
import { v } from 'convex/values'
import { query } from './_generated/server'
import { exactMatchFirst, lastTagWord, MAX_SUGGESTIONS, MIN_SUGGESTION_START, normalizeText, splitTagWords, unpackWords } from './dictionaryRules'
import { MAX_TAG_LENGTH, MAX_TAGS } from './podRules'
import { requireUserId } from './pods'

/** The words around the place where a word is, or would be. Null when the dictionary isn't loaded. */
async function findNearbyWords(ctx: QueryCtx, word: string) {
  const chunk = await ctx.db
    .query('dictionaryWords')
    .withIndex('by_start', q => q.lte('start', normalizeText(word)))
    .order('desc')
    .first()
  return chunk && unpackWords(chunk.words)
}

async function isKnownWord(ctx: QueryCtx, word: string): Promise<boolean> {
  // Single letters and names such as "3d" or "web3" aren't spelling mistakes
  if (word.length === 1 || /\p{N}/u.test(word)) return true
  const nearby = await findNearbyWords(ctx, word)
  if (!nearby || nearby.includes(word)) return true
  if (!word.includes('-')) return false
  const parts = await Promise.all(word.split('-').map(part => isKnownWord(ctx, part)))
  return parts.every(Boolean)
}

/** Whether more letters could still turn it into a word. Accents don't matter yet. */
async function startsKnownWord(ctx: QueryCtx, start: string) {
  const key = normalizeText(start)
  const nearby = await findNearbyWords(ctx, start)
  if (nearby?.some(word => normalizeText(word).startsWith(key))) return true
  const next = await ctx.db.query('dictionaryWords').withIndex('by_start', q => q.gt('start', key)).first()
  return next?.start.startsWith(key) ?? false
}

async function findSuggestions(ctx: QueryCtx, start: string) {
  const key = normalizeText(start)
  if (key.length < MIN_SUGGESTION_START) return []
  // In this order, a prefix without longer ones comes right before everything that starts with it
  const match = await ctx.db
    .query('dictionarySuggestions')
    .withIndex('by_prefix', q => q.lte('prefix', key))
    .order('desc')
    .first()
  if (!match || !key.startsWith(match.prefix)) return []
  const matching = match.words.filter(({ word }) => normalizeText(word).startsWith(key))
  return exactMatchFirst(matching, start).slice(0, MAX_SUGGESTIONS)
}

/**
 * The words of the text that are in neither the English nor the Portuguese dictionary. While someone is typing,
 * the last word isn't one of them if it could still become a known word, and gets suggestions to complete it.
 */
export const checkText = query({
  args: { text: v.string(), isTyping: v.boolean() },
  handler: async (ctx, { text, isTyping }) => {
    await requireUserId(ctx)
    const checked = text.slice(0, MAX_TAGS * (MAX_TAG_LENGTH + 1))
    const unfinished = isTyping ? splitTagWords(lastTagWord(checked)).at(-1) : undefined

    const words = splitTagWords(checked)
    if (unfinished) words.pop()
    const [known, unfinishedIsFine, suggestions] = await Promise.all([
      Promise.all(words.map(word => isKnownWord(ctx, word))),
      !unfinished || isKnownWord(ctx, unfinished).then(isKnown => isKnown || startsKnownWord(ctx, unfinished)),
      unfinished ? findSuggestions(ctx, unfinished) : []
    ])

    const unknownWords = words.filter((_, index) => !known[index])
    if (unfinished && !unfinishedIsFine) unknownWords.push(unfinished)
    return { unknownWords: [...new Set(unknownWords)], suggestions }
  }
})
