import { useLocalSearchParams } from 'expo-router'

import { ChatScreen } from '@/components/chat-screen'

/** The conversation with a person, which starts with the first message if there is none yet. */
export default function ConversationWithScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>()
  return <ChatScreen target={{ handle }} />
}
