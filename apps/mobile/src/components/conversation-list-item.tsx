import type { api } from '@junto/web/convex/_generated/api'
import type { FunctionReturnType } from 'convex/server'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'

import { Text } from '@/components/ui/text'
import { UserAvatar } from '@/components/user-avatar'
import { timeAgo } from '@/lib/time-ago'
import { cn } from '@/lib/utils'

type Conversation = FunctionReturnType<typeof api.chats.listConversations>['page'][number]

/** A conversation with its last message. Tapping it opens it. */
export function ConversationListItem({ conversation }: { conversation: Conversation }) {
  const { conversationId, person, text, isMine, lastMessageAt, unreadCount } = conversation
  // Null when the account no longer exists
  const name = person?.name ?? 'Deleted account'
  const lastMessage = `${isMine ? 'You: ' : ''}${text}`
  const time = timeAgo(lastMessageAt)
  const unread = unreadCount > 99 ? '99+' : String(unreadCount)

  return (
    <Link asChild href={{ pathname: '/(tabs)/(messages)/messages/[conversationId]', params: { conversationId } }}>
      <Pressable
        accessibilityLabel={`${name}, ${unreadCount ? `${unread} unread, ` : ''}${lastMessage}, ${time}`}
        className="flex-row items-center gap-3 rounded-lg p-3 active:opacity-70"
      >
        <UserAvatar name={name} image={person?.image} />
        <View className="flex-1">
          <View className="flex-row items-baseline gap-2">
            <Text numberOfLines={1} className="flex-1 font-semibold">{name}</Text>
            <Text className="text-xs text-muted-foreground">{time}</Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Text numberOfLines={1} className={cn('flex-1 text-sm', unreadCount ? 'font-medium' : 'text-muted-foreground')}>{lastMessage}</Text>
            {unreadCount > 0 && (
              <View className="rounded-full bg-red-600 px-1.5">
                <Text className="text-xs leading-5 font-semibold text-white">{unread}</Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </Link>
  )
}
