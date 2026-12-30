import type { FunctionArgs } from 'convex/server'
import type { api } from '#convex/api'

/** A conversation, or the person to write to when there may not be one yet. */
export type ChatTarget = FunctionArgs<typeof api.chats.getChat>['chat']

/** The chat window in the corner. It stays open while moving between pages. */
export function useChat() {
  const isOpen = useState('chat-open', () => false)
  // Null while only the list of conversations shows
  const target = useState<ChatTarget | null>('chat-target', () => null)

  return {
    isOpen,
    target,
    openWith(handle: string) {
      target.value = { handle }
      isOpen.value = true
    },
    reset() {
      target.value = null
      isOpen.value = false
    }
  }
}
