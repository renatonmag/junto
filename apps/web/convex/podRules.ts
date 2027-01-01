// Shared with the web app, so keep server code out of this file

export const DEFAULT_POD_TITLE = 'New pod'

export const POD_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif']

// Including the owner
export const DEFAULT_MAX_PARTICIPANTS = 5
export const MIN_MAX_PARTICIPANTS = 2
export const MAX_MAX_PARTICIPANTS = 10
// The form asks for a confirmation above this
export const RECOMMENDED_MAX_PARTICIPANTS = 5

export function isValidMaxParticipants(value: number) {
  return Number.isInteger(value) && value >= MIN_MAX_PARTICIPANTS && value <= MAX_MAX_PARTICIPANTS
}

/** Whether the title was changed from the one every draft starts with. */
export function isCustomPodTitle(title: string) {
  const trimmed = title.trim()
  return trimmed !== '' && trimmed.toLowerCase() !== DEFAULT_POD_TITLE.toLowerCase()
}

// For a pod's join message, and for what people write when they ask to join
export const MAX_JOIN_MESSAGE_LENGTH = 500

export const MAX_POST_TITLE_LENGTH = 100
export const MAX_POST_TEXT_LENGTH = 20_000

export const MAX_COMMENT_LENGTH = 5000

/** Whether the Markdown has any content, and not just blank lines (saved as <br />) or empty list items. */
export function hasMarkdownContent(markdown: string) {
  return markdown
    .replaceAll('<br />', '')
    .split('\n')
    .some(line => !/^[ \t]*(?:(?:[-*+]|\d+[.)])[ \t]*)*$/.test(line))
}

// How often a tab says that it still has a pod's page open, in milliseconds.
// Browsers slow a background tab's timers down to one run per minute
export const HEARTBEAT_INTERVAL = 60 * 1000

export const MAX_TAGS = 5
export const MAX_TAG_LENGTH = 30

/** The tag as it is saved: lowercase, without a # or extra spaces. Empty when nothing is left. */
export function normalizeTag(tag: string) {
  return tag.normalize('NFC').replace(/^[\s#]+/, '').replace(/\s+/g, ' ').trim().toLowerCase()
}

export const MAX_SEARCH_LENGTH = 100

// The most that a list of everyone's pods loads at once
export const MAX_PODS_PER_LOAD = 100
