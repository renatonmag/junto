import type { Id } from '@junto/web/convex/_generated/dataModel'
import { useLocalSearchParams } from 'expo-router'

import { ChatScreen } from '@/components/chat-screen'

/** A conversation that exists. */
export default function ConversationScreen() {
  // From the link, so it may not be a real ID. The chat then shows an error
  const { conversationId } = useLocalSearchParams<{ conversationId: Id<'conversations'> }>()
  return <ChatScreen target={{ conversationId }} />
}
