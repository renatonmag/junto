// Shared with the web app, so keep server code out of this file

export const MAX_NAME_LENGTH = 50

export const MIN_HANDLE_LENGTH = 3
export const MAX_HANDLE_LENGTH = 30

/** A handle as it is saved: lowercase and without the @, so two handles never differ only in case. */
export function normalizeHandle(handle: string) {
  return handle.trim().replace(/^@/, '').toLowerCase()
}

/** Whether a normalized handle only has allowed characters, and an allowed length. */
export function isValidHandle(handle: string) {
  return /^[a-z0-9_]+$/.test(handle) && handle.length >= MIN_HANDLE_LENGTH && handle.length <= MAX_HANDLE_LENGTH
}
