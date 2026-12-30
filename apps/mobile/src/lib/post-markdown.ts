const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s/

/**
 * The editor's Markdown as it is saved. The editor puts only one line break between
 * paragraphs, but Markdown needs a blank line. Items of the same list stay together.
 */
export function toPostMarkdown(markdown: string) {
  const lines = markdown.split('\n').filter(line => line.trim() !== '')
  return lines
    .map((line, index) => {
      if (index === 0) return line
      const sameList = LIST_ITEM.test(line) && LIST_ITEM.test(lines[index - 1]!)
      return (sameList ? '\n' : '\n\n') + line
    })
    .join('')
}

/** The address to link to, or null when it isn't valid. Only web and email links are allowed. */
export function toLinkUrl(input: string) {
  const text = input.trim()
  const url = /^(?:https?:\/\/|mailto:)/i.test(text) ? text : `https://${text}`
  if (!/^(?:https?:\/\/[^\s/:?#]+(?::\d+)?(?:[/?#]\S*)?|mailto:[^\s@]+@[^\s@]+)$/i.test(url)) return null
  // These would end the link early in Markdown
  return url.replace(/[()<>\\]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
}
