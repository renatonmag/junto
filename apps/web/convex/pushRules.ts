import { v } from 'convex/values'

// The most messages Expo takes at once
export const MAX_MESSAGES = 100

// The Android channels, which the mobile app creates. Android doesn't show notifications of other ones
export const PUSH_CHANNELS = { messages: 'messages', pods: 'pods' } as const

/** What a phone shows, and what the app needs to open the right screen. Anyone who sees the phone can read it. */
export const pushMessage = v.object({
  title: v.string(),
  body: v.string(),
  channelId: v.union(v.literal(PUSH_CHANNELS.messages), v.literal(PUSH_CHANNELS.pods)),
  // On Android, a new notification replaces the one with the same tag
  tag: v.optional(v.string()),
  data: v.union(
    v.object({ conversationId: v.id('conversations') }),
    v.object({ podId: v.id('pods'), notificationId: v.id('notifications') })
  )
})

// What Expo answers about each message, in tickets and receipts
type PushResult = { status: string, id?: string, details?: { error?: string } } | undefined

export function isPushToken(token: string) {
  return /^Expo(?:nent)?PushToken\[[\w-]{1,200}\]$/.test(token)
}

/** What to say about something that happened in a pod, or null when it isn't worth a push notification. */
export function podPushText(type: string, name: string, isOwnPost: boolean) {
  switch (type) {
    case 'comment': return isOwnPost ? `${name} commented on your post` : `${name} also commented on a post`
    case 'joinRequest': return `${name} asked to join`
    case 'accepted': return `${name} accepted your request to join`
    default: return null
  }
}

/** The tokens of phones that no longer have the app. The results are in the same order. */
export function findDeadTokens(tokens: string[], results: PushResult[]) {
  return tokens.filter((_, index) => results[index]?.details?.error === 'DeviceNotRegistered')
}

/** What to ask Expo later, about the messages it accepted. */
export function findReceiptIds(tokens: string[], results: PushResult[]) {
  return tokens.flatMap((token, index) => {
    const result = results[index]
    return result?.status === 'ok' && result.id ? [{ id: result.id, token }] : []
  })
}

export function chunk<T>(items: T[], size: number) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size))
}
