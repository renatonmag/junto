/**
 * Builds the dictionary that checks and suggests words for tags, and loads it into a Convex deployment.
 * It replaces what the two dictionary tables have, so running it again does no harm:
 *
 *   pnpm --filter @junto/web load:dictionary          # development
 *   pnpm --filter @junto/web load:dictionary --prod   # production
 *
 * With --build-only it stops before loading. See the credits page for the sources and their licences.
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import en from 'dictionary-en'
import enGb from 'dictionary-en-gb'
import pt from 'dictionary-pt'
import type { DictionaryLanguage } from '../convex/dictionaryRules.ts'
import { compareWords, MIN_SUGGESTION_START, normalizeText, packWords } from '../convex/dictionaryRules.ts'
import { ALLOWED_PORTUGUESE_WORDS, ALLOWED_WORDS, BLOCKED_PATTERNS } from './blockedWords.ts'

const FREQUENCIES = 'https://raw.githubusercontent.com/hermitdave/FrequencyWords/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018'
const BLOCKLISTS = 'https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/5faf2ba42d7b1c0977169ec3611df25a3c08eb13'
const OUTPUT = new URL('../.data/dictionary/', import.meta.url)

// As long as a tag can be
const MAX_WORD_LENGTH = 30
const WORDS_PER_CHUNK = 1000
// A prefix with more words than this only has its most common ones
const MAX_WORDS_PER_PREFIX = 50
const COMMON_WORDS_PER_PREFIX = 12
// Subtitles are full of names, which are rarely what a pod is about
const NAME_WEIGHT = 0.05

interface Rule { strip: string, add: string, condition: RegExp | null }
interface Affix { isPrefix: boolean, combines: boolean, rules: Rule[] }

/**
 * Every form of the words in a Hunspell dictionary, and whether it can be suggested. Only does what these
 * dictionaries need: affixes have no affixes of their own, except for abbreviations, which are left out.
 */
function expandDictionary({ aff, dic }: { aff: Uint8Array, dic: Uint8Array }) {
  const decoder = new TextDecoder()
  const affixes = new Map<string, Affix>()
  const special: Record<string, string> = {}

  for (const line of decoder.decode(aff).split('\n')) {
    const [type = '', flag = '', strip = '', added = '', condition = '.'] = line.trim().split(/\s+/)
    if (type === 'SFX' || type === 'PFX') {
      const affix = affixes.get(flag)
      if (!affix) {
        affixes.set(flag, { isPrefix: type === 'PFX', combines: strip === 'Y', rules: [] })
      } else if (!added.includes('/')) {
        affix.rules.push({
          strip: strip === '0' ? '' : strip,
          add: added === '0' ? '' : added,
          condition: condition === '.' ? null : new RegExp(affix.isPrefix ? `^${condition}` : `${condition}$`)
        })
      }
    } else if (['NOSUGGEST', 'FORBIDDENWORD', 'ONLYINCOMPOUND'].includes(type)) {
      special[type] = flag
    }
  }

  function* apply(word: string, { isPrefix, rules }: Affix) {
    for (const { strip, add, condition } of rules) {
      if (condition && !condition.test(word)) continue
      if (isPrefix && word.startsWith(strip)) yield add + word.slice(strip.length)
      if (!isPrefix && word.endsWith(strip)) yield word.slice(0, word.length - strip.length) + add
    }
  }

  const words = new Map<string, boolean>()
  for (const line of decoder.decode(dic).split('\n').slice(1)) {
    const [, word, flags = ''] = line.trim().match(/^([^\s/]+)(?:\/(\S+))?/) ?? []
    if (!word || flags.includes(special.FORBIDDENWORD ?? ' ') || flags.includes(special.ONLYINCOMPOUND ?? ' ')) continue
    const canSuggest = !flags.includes(special.NOSUGGEST ?? ' ')
    const add = (form: string) => words.set(form, canSuggest && words.get(form) !== false)

    add(word)
    const used = [...flags].map(flag => affixes.get(flag)).filter(affix => affix !== undefined)
    const combining = [word]
    for (const suffix of used.filter(affix => !affix.isPrefix)) {
      for (const form of apply(word, suffix)) {
        add(form)
        if (suffix.combines) combining.push(form)
      }
    }
    for (const prefix of used.filter(affix => affix.isPrefix)) {
      for (const base of prefix.combines ? combining : [word]) {
        for (const form of apply(base, prefix)) add(form)
      }
    }
  }
  return words
}

async function download(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  return (await response.text()).split('\n').map(line => line.trim()).filter(line => line !== '')
}

/** How often each word is used, as a share of all of the language's words. */
async function loadFrequencies(language: string) {
  const counts = (await download(`${FREQUENCIES}/${language}/${language}_full.txt`)).map((line) => {
    const [word = '', count] = line.split(' ')
    return [word.normalize('NFC'), Number(count)] as const
  })
  const total = counts.reduce((sum, [, count]) => sum + count, 0)
  return new Map(counts.map(([word, count]) => [word, count / total]))
}

const [enFrequencies, ptFrequencies, ...blocklists] = await Promise.all([
  loadFrequencies('en'),
  loadFrequencies('pt_br'),
  download(`${BLOCKLISTS}/en`),
  download(`${BLOCKLISTS}/pt`)
])

const allowed = new Set(ALLOWED_WORDS.map(normalizeText))
const allowedInPortuguese = new Set(ALLOWED_PORTUGUESE_WORDS)
const blocked = new Set(blocklists.flat().map(normalizeText).filter(word => !allowed.has(word)))

function isBlocked(key: string, language: DictionaryLanguage) {
  if (allowed.has(key) || (language === 'pt' && allowedInPortuguese.has(key))) return false
  return blocked.has(key) || (key.endsWith('s') && blocked.has(key.slice(0, -1))) || BLOCKED_PATTERNS.some(pattern => pattern.test(key))
}

const words = new Set<string>()
const hyphenated = new Set<string>()
const suggestions = new Map<string, { frequency: number, languages: DictionaryLanguage[] }>()

for (const { language, dictionary, frequencies } of [
  { language: 'en' as const, dictionary: en, frequencies: enFrequencies },
  { language: 'en' as const, dictionary: enGb, frequencies: enFrequencies },
  { language: 'pt' as const, dictionary: pt, frequencies: ptFrequencies }
]) {
  const forms = expandDictionary(dictionary)
  for (const [form, canSuggest] of forms) {
    const word = form.normalize('NFC').toLowerCase()
    if (word.length > MAX_WORD_LENGTH || !/^\p{L}[\p{L}'-]*$/u.test(word)) continue
    const frequency = frequencies.get(word)
    if (word.includes('-')) {
      // Portuguese has millions, most of them verbs with pronouns that nobody uses
      if (frequency) hyphenated.add(word)
    } else {
      words.add(word)
    }
    if (!frequency || !canSuggest || word.length <= MIN_SUGGESTION_START || word.includes('\'') || isBlocked(normalizeText(word), language)) continue

    const isName = form !== word && !forms.has(word)
    const suggestion = suggestions.get(word) ?? { frequency: 0, languages: [] }
    suggestion.frequency = Math.max(suggestion.frequency, frequency * (isName ? NAME_WEIGHT : 1))
    if (!suggestion.languages.includes(language)) suggestion.languages.push(language)
    suggestions.set(word, suggestion)
  }
}

// The check splits other words at their hyphens
for (const word of hyphenated) if (word.split('-').some(part => !words.has(part))) words.add(word)

// Sorting by a key made once is much faster than compareWords, with the same result
const sorted = [...words].map(word => ({ word, key: normalizeText(word) }))
sorted.sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : compareWords(a.word, b.word))

const chunks: { start: string, words: string }[] = []
for (let from = 0; from < sorted.length;) {
  let to = Math.min(from + WORDS_PER_CHUNK, sorted.length)
  // Words that only differ in their accents stay together
  while (to < sorted.length && sorted[to]!.key === sorted[to - 1]!.key) to++
  chunks.push({ start: sorted[from]!.key, words: packWords(sorted.slice(from, to).map(({ word }) => word)) })
  from = to
}

const ranked = [...suggestions]
  .map(([word, { frequency, languages }]) => ({ word, languages, frequency, key: normalizeText(word) }))
  .sort((a, b) => b.frequency - a.frequency || (a.key < b.key ? -1 : 1))

const prefixes: { prefix: string, words: { word: string, languages: DictionaryLanguage[] }[] }[] = []
function addPrefixes(candidates: typeof ranked, length: number) {
  const groups = Map.groupBy(candidates, ({ key }) => key.slice(0, length))
  for (const [prefix, group] of groups) {
    const isComplete = group.length <= MAX_WORDS_PER_PREFIX
    // Words that end here have no longer prefix to be in
    const included = isComplete ? group : group.filter(({ key }, index) => index < COMMON_WORDS_PER_PREFIX || key === prefix)
    prefixes.push({ prefix, words: included.map(({ word, languages }) => ({ word, languages })) })
    if (!isComplete) addPrefixes(group.filter(({ key }) => key !== prefix), length + 1)
  }
}
addPrefixes(ranked, MIN_SUGGESTION_START)

mkdirSync(OUTPUT, { recursive: true })
const tables = { dictionaryWords: chunks, dictionarySuggestions: prefixes }
for (const [table, documents] of Object.entries(tables)) {
  writeFileSync(new URL(`${table}.jsonl`, OUTPUT), documents.map(document => JSON.stringify(document)).join('\n'))
}
console.log(`${words.size} words in ${chunks.length} documents, and ${suggestions.size} suggestions in ${prefixes.length}`)

const options = process.argv.slice(2)
if (!options.includes('--build-only')) {
  for (const table of Object.keys(tables)) {
    const { status } = spawnSync('convex', ['import', '--table', table, '--replace', '--yes', ...options, `.data/dictionary/${table}.jsonl`], {
      cwd: new URL('..', import.meta.url),
      stdio: 'inherit'
    })
    if (status !== 0) process.exit(status ?? 1)
  }
}
