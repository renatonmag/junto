import type { api } from '@junto/web/convex/_generated/api'
import type { FunctionReturnType } from 'convex/server'
import { View } from 'react-native'

import { ChatMessages } from '@/components/chat-messages'
import { ChatRequest } from '@/components/chat-request'
import type { ChatTarget } from '@/components/chat-screen'
import { ChatWriteBar } from '@/components/chat-write-bar'
import { Text } from '@/components/ui/text'
import { useMarkConversationRead } from '@/lib/use-mark-conversation-read'

type Chat = NonNullable<FunctionReturnType<typeof api.chats.getChat>>

type Props = {
  target: ChatTarget
  chat: Chat
  // Of the other person
  name: string
}

function hint(state: Chat['state'], name: string) {
  switch (state) {
    case 'new': return `Write your first message to ${name}.`
    case 'waiting': return `Waiting for ${name} to accept. You can keep writing.`
    case 'declined': return `${name} declined this conversation, so you can't write to them.`
    case 'declinedByMe': return 'You declined this conversation. Writing a message opens it again.'
  }
}

/** The messages with a person, and what the user can do below them: write, or answer their request. */
export function ChatConversation({ target, chat, name }: Props) {
  // Null until someone writes
  const { conversationId } = chat
  useMarkConversationRead(conversationId, chat.unreadCount)
  const message = hint(chat.state, name)
  const canWrite = chat.person !== null && chat.state !== 'declined'

  return (
    <>
      {conversationId ? <ChatMessages conversationId={conversationId} /> : <View className="flex-1" />}
      {(canWrite || message !== undefined) && (
        <View className="gap-2 border-t border-border p-3">
          {conversationId && chat.state === 'request' && <ChatRequest conversationId={conversationId} name={name} />}
          {message !== undefined && <Text variant="muted" accessibilityLiveRegion="polite">{message}</Text>}
          {canWrite && <ChatWriteBar target={target} name={name} />}
        </View>
      )}
    </>
  )
}
