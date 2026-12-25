import { z } from 'zod'
import { isValidHandle, MAX_HANDLE_LENGTH, MAX_NAME_LENGTH, MIN_HANDLE_LENGTH, normalizeHandle } from '~~/convex/profileRules'

const name = z.string().trim().max(MAX_NAME_LENGTH, `Use at most ${MAX_NAME_LENGTH} characters.`)

export const INVALID_HANDLE_MESSAGE = `Use ${MIN_HANDLE_LENGTH} to ${MAX_HANDLE_LENGTH} characters: a to z, 0 to 9 or _.`

export const profileSchema = z.object({
  firstName: name.min(1, 'Enter your name.'),
  lastName: name,
  handle: z.string().transform(normalizeHandle).refine(isValidHandle, INVALID_HANDLE_MESSAGE)
})
