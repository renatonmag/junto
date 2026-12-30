/** Splits plain text into its web links and what is around them. Only finds links that start with http:// or https://. */
export function linkify(text: string) {
  const parts: { text: string, isLink: boolean }[] = []
  let end = 0
  // Without the punctuation after a link, which belongs to the sentence
  for (const match of text.matchAll(/\bhttps?:\/\/[^\s<>"]*[^\s<>"'.,;:!?)\]}]/gi)) {
    if (match.index > end) parts.push({ text: text.slice(end, match.index), isLink: false })
    parts.push({ text: match[0], isLink: true })
    end = match.index + match[0].length
  }
  if (end < text.length) parts.push({ text: text.slice(end), isLink: false })
  return parts
}
