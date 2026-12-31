import { api } from '@junto/web/convex/_generated/api'
import type { Id } from '@junto/web/convex/_generated/dataModel'
import { useMutation } from 'convex/react'
import { useIsFocused } from 'expo-router'
import { useEffect } from 'react'

import { useAppActive } from '@/lib/use-app-active'

/** Marks a conversation as read, also the messages that arrive later, while its screen is visible. */
export function useMarkConversationRead(conversationId: Id<'conversations'> | null, unreadCount: number) {
  const markRead = useMutation(api.chats.markRead)
  const focused = useIsFocused()
  const active = useAppActive()

  useEffect(() => {
    if (!focused || !active || !unreadCount || !conversationId) return
    markRead({ conversationId }).catch(() => {
      // The next message tries again
    })
  }, [focused, active, unreadCount, conversationId, markRead])
}
