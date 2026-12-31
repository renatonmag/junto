import { linkify } from '@junto/web/app/lib/linkify'
import type { api } from '@junto/web/convex/_generated/api'
import type { FunctionReturnType } from 'convex/server'
import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import { openLink } from '@/lib/open-link'
import { timeAgo } from '@/lib/time-ago'
import { cn } from '@/lib/utils'

type Message = FunctionReturnType<typeof api.chats.listMessages>['page'][number]

type Props = {
  message: Message
  // Whether the time goes above it
  showsTime: boolean
}

/** A message, on the right when the user wrote it. */
export function ChatMessage({ message, showsTime }: Props) {
  const { text, isMine, _creationTime } = message
  const parts = linkify(text)
  const textClass = cn('text-sm', isMine && 'text-primary-foreground')

  return (
    <View>
      {showsTime && <Text className="my-2 text-center text-xs text-muted-foreground">{timeAgo(_creationTime)}</Text>}
      <View className={cn('max-w-[85%] rounded-2xl px-3 py-1.5', isMine ? 'self-end bg-primary' : 'self-start bg-muted')}>
        <Text
          selectable
          // The sides and colours don't say who wrote it. A label would hide the links, so those go without
          accessibilityLabel={parts.some(part => part.isLink) ? undefined : `${isMine ? 'You' : 'Them'}: ${text}`}
          className={textClass}
        >
          {parts.map((part, index) => part.isLink
            ? <Text key={index} role="link" className={cn(textClass, 'underline')} onPress={() => openLink(part.text)}>{part.text}</Text>
            : part.text)}
        </Text>
      </View>
    </View>
  )
}
