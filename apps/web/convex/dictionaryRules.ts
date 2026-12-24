// Shared with the web app and scripts/loadDictionary.ts, which Node runs as it is:
// keep server code and imports out of this file

export type DictionaryLanguage = 'en' | 'pt'

// The box opens from this many letters
export const MIN_SUGGESTION_START = 2
export const MAX_SUGGESTIONS = 6

/** Lowercase and without accents, so "culinaria" also finds "Culinária". */
export function normalizeText(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036F]/g, '').normalize('NFC').toLowerCase()
}

/** Sorts words without accents, and then those that only differ in them. The order Convex's indexes have. */
export function compareWords(a: string, b: string) {
  const [keyA, keyB] = [normalizeText(a), normalizeText(b)]
  if (keyA !== keyB) return keyA < keyB ? -1 : 1
  return a < b ? -1 : a > b ? 1 : 0
}

/** Moves the word that is exactly what was typed to the top, and keeps the order of the others. */
export function exactMatchFirst<T extends { word: string }>(suggestions: T[], typed: string) {
  return [...suggestions].sort((a, b) => Number(b.word === typed) - Number(a.word === typed))
}

/** Packs sorted words. Each one starts with how many letters it shares with the one before, in base 36. */
export function packWords(words: string[]) {
  return words.map((word, index) => {
    const previous = words[index - 1] ?? ''
    let shared = 0
    while (shared < 35 && shared < word.length && word[shared] === previous[shared]) shared++
    return shared.toString(36) + word.slice(shared)
  }).join('\n')
}

export function unpackWords(packed: string) {
  let previous = ''
  return packed.split('\n').map((line) => {
    previous = previous.slice(0, Number.parseInt(line[0]!, 36)) + line.slice(1)
    return previous
  })
}

/** The words of a tag, lowercase. Contractions and hyphenated words are a single one. */
export function splitTagWords(tag: string): string[] {
  return tag.normalize('NFC').toLowerCase().replaceAll('’', '\'').match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu) ?? []
}

/** The word at the end of a tag that is being typed. Empty after a space. */
export function lastTagWord(tag: string) {
  return tag.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*$/u)?.[0] ?? ''
}
