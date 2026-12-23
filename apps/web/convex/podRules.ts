// Shared with the web app, so keep server code out of this file

export const DEFAULT_POD_TITLE = 'New pod'

export const POD_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif']

// Including the owner
export const DEFAULT_MAX_PARTICIPANTS = 5
export const MIN_MAX_PARTICIPANTS = 2
export const MAX_MAX_PARTICIPANTS = 100

export function isValidMaxParticipants(value: number) {
  return Number.isInteger(value) && value >= MIN_MAX_PARTICIPANTS && value <= MAX_MAX_PARTICIPANTS
}

/** Whether the title was changed from the one every draft starts with. */
export function isCustomPodTitle(title: string) {
  const trimmed = title.trim()
  return trimmed !== '' && trimmed.toLowerCase() !== DEFAULT_POD_TITLE.toLowerCase()
}

/** Whether the Markdown has any content, and not just blank lines (saved as <br />) or empty list items. */
export function hasPodDescription(markdown: string) {
  return markdown
    .replaceAll('<br />', '')
    .split('\n')
    .some(line => !/^[ \t]*(?:(?:[-*+]|\d+[.)])[ \t]*)*$/.test(line))
}
