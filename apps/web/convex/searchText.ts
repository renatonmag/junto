import type { Doc } from './_generated/dataModel'
import { normalizeText } from './dictionaryRules'
import { DEFAULT_MAX_PARTICIPANTS } from './podRules'

// Convex allows no more words in a search
const MAX_SEARCH_WORDS = 16

/** Splits normalized text like Convex's search does: on everything that isn't a letter or a number. */
function splitWords(text: string) {
  return text.split(/[^\p{Alphabetic}\p{N}]+/u).filter(word => word !== '')
}

/** The words of Markdown, without URLs, image descriptions and codes. Search ignores the punctuation that is left. */
function markdownWords(markdown: string) {
  return markdown
    .replace(/!\[[^\][]*\]/g, ' ')
    .replace(/https?:\/\/[^\s()<>]*/g, ' ')
    .replace(/<br \/>|&#x[\da-f]{1,4};/gi, ' ')
}

export function isPodFull({ participantCount = 1, maxParticipants = DEFAULT_MAX_PARTICIPANTS }: Pick<Doc<'pods'>, 'participantCount' | 'maxParticipants'>) {
  return participantCount >= maxParticipants
}

/** What search needs to find an active pod. Update it whenever one of these fields changes. */
export function podSearchFields(pod: Pick<Doc<'pods'>, 'title' | 'tags' | 'description' | 'participantCount' | 'maxParticipants'>) {
  const searchTitle = normalizeText([pod.title, ...pod.tags ?? []].join('\n'))
  return {
    searchTitle,
    searchText: `${searchTitle}\n${normalizeText(markdownWords(pod.description))}`,
    isFull: isPodFull(pod)
  }
}

/** The different words of what someone searches for. */
export function searchWords(text: string) {
  return [...new Set(splitWords(normalizeText(text)))].slice(0, MAX_SEARCH_WORDS)
}

/** How many of the words the text has. The last one may still be being typed, so the start of a word is enough. */
export function countMatches(text: string, words: string[]) {
  const textWords = new Set(splitWords(text))
  return words.filter((word, index) => textWords.has(word)
    || (index === words.length - 1 && [...textWords].some(textWord => textWord.startsWith(word)))).length
}
