const EXCERPT_LENGTH = 200
// Enough for an excerpt. The patterns below get slow on long, odd input, and a list runs them for every pod
const MAX_INPUT_LENGTH = 2000

// Escaped characters are moved here while the syntax is removed, so \* stays a literal *
const PRIVATE_USE = 0xE000

/** The start of the Markdown as plain text on one line, without images. */
export function markdownExcerpt(markdown: string, maxLength = EXCERPT_LENGTH) {
  const text = markdown
    .slice(0, MAX_INPUT_LENGTH)
    .replace(/\\([!-/:-@[-`{-~])/g, (_, char: string) => String.fromCharCode(PRIVATE_USE + char.charCodeAt(0)))
    // Line breaks
    .replace(/<br \/>|\\$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<([a-z][a-z\d+.-]*:[^>\s]*)>/gi, '$1')
    // Horizontal rules and code fences
    .replace(/^[ \t]*(?:([-*_])(?:[ \t]*\1){2,}[ \t]*|```.*)$/gm, '')
    // List, quote and heading markers
    .replace(/^[ \t]*(?:(?:[-*+>]|\d+[.)]|#{1,6})(?:[ \t]+|$))+/gm, '')
    .replace(/`/g, '')

  return truncate(removeEmphasis(removeEmphasis(text))
    .replace(/&#x([\da-f]{1,4});/gi, (_, code: string) => String.fromCharCode(Number.parseInt(code, 16)))
    .replace(/[\uE000-\uE07F]/g, char => String.fromCharCode(char.charCodeAt(0) - PRIVATE_USE))
    .replace(/\s+/g, ' ')
    .trim(), maxLength)
}

// ![alt](url), where the URL can be in <>, or have parentheses in pairs
const IMAGE = /(?<!\\)!\[(?:\\.|[^[\]\\])*\]\((?:<([^<>\n]*)>|((?:\\.|\([^\s()]*\)|[^\s()\\<])+))/g

/** The URLs of the images in the Markdown, in order and without duplicates. */
export function markdownImages(markdown: string) {
  const urls = Array.from(markdown.matchAll(IMAGE), ([, bracketed, plain]) => (bracketed ?? plain ?? '').replace(/\\([!-/:-@[-`{-~])/g, '$1'))
  return [...new Set(urls)].filter(url => url !== '')
}

/** Run twice to also remove emphasis inside emphasis. */
function removeEmphasis(text: string) {
  return text
    .replace(/(\*{1,3}|~~)(?=\S)(.*?\S)\1/g, '$2')
    .replace(/(?<!\w)(_{1,3})(?=\S)(.*?\S)\1(?!\w)/g, '$2')
}

function truncate(text: string, maxLength: number) {
  // By code point, so an emoji is never cut in half
  const characters = Array.from(text)
  return characters.length > maxLength ? `${characters.slice(0, maxLength).join('').trimEnd()}…` : text
}
