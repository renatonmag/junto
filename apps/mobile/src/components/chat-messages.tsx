import { api } from '@junto/web/convex/_generated/api'
import type { Id } from '@junto/web/convex/_generated/dataModel'
import { usePaginatedQuery_experimental as usePaginatedQuery } from 'convex/react'
import { ActivityIndicator, FlatList, View } from 'react-native'

import { ChatMessage } from '@/components/chat-message'
import { FormAlert } from '@/components/form-alert'

const PAGE_SIZE = 30
// The time shows again after this long without messages
const TIME_GAP = 15 * 60 * 1000

/** A conversation's messages, with the newest at the bottom. Loads older ones while scrolling up. */
export function ChatMessages({ conversationId }: { conversationId: Id<'conversations'> }) {
  const { data: messages, error, canLoadMore, isLoading, loadMore } = usePaginatedQuery({
    query: api.chats.listMessages,
    args: { conversationId },
    initialNumItems: PAGE_SIZE,
  })

  if (error) {
    return (
      <View className="flex-1 p-4">
        <FormAlert message="Could not load the messages. Please try again later." />
      </View>
    )
  }

  return (
    <FlatList
      // Upside down, so it starts at the bottom and stays there when messages arrive.
      // The first message is the newest, and the footer is at the top
      inverted
      data={messages}
      keyExtractor={message => message._id}
      renderItem={({ item, index }) => {
        const previous = messages?.[index + 1]
        const showsTime = !previous || item._creationTime - previous._creationTime > TIME_GAP
        return <ChatMessage message={item} showsTime={showsTime} />
      }}
      className="flex-1"
      contentContainerClassName="gap-1 px-4 py-4"
      // Keeps older messages in place while the user reads them
      maintainVisibleContentPosition={{ minIndexForVisible: 0, autoscrollToTopThreshold: 50 }}
      keyboardShouldPersistTaps="handled"
      onEndReached={() => {
        if (canLoadMore) loadMore(PAGE_SIZE)
      }}
      ListFooterComponent={isLoading ? <ActivityIndicator className="mb-2" colorClassName="accent-muted-foreground" /> : undefined}
    />
  )
}
