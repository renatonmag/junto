import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, usePaginatedQuery_experimental as usePaginatedQuery } from 'convex/react'
import { ActivityIndicator, FlatList, View } from 'react-native'

import { ConversationListItem } from '@/components/conversation-list-item'
import { FormAlert } from '@/components/form-alert'
import { MenuButton } from '@/components/menu-button'
import { SafeAreaView } from '@/components/safe-area-view'
import { Text } from '@/components/ui/text'

const PAGE_SIZE = 20

/** The user's conversations, with the latest message first. */
export default function MessagesScreen() {
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const { data: conversations, error, canLoadMore, isLoading, loadMore } = usePaginatedQuery({
    query: api.chats.listConversations,
    args: isAuthenticated ? {} : 'skip',
    initialNumItems: PAGE_SIZE,
  })

  function content() {
    if (error) {
      return (
        <View className="px-6">
          <FormAlert message="Could not load your conversations. Please try again later." />
        </View>
      )
    }
    return (
      <FlatList
        data={conversations}
        keyExtractor={conversation => conversation.conversationId}
        renderItem={({ item }) => <ConversationListItem conversation={item} />}
        contentContainerClassName="gap-1 px-3 pb-6"
        onEndReached={() => {
          if (canLoadMore) loadMore(PAGE_SIZE)
        }}
        ListEmptyComponent={isLoading || canLoadMore
          ? undefined
          : <Text variant="muted" className="px-3">No conversations yet. Start one with the Message button on someone's profile.</Text>}
        ListFooterComponent={isLoading ? <ActivityIndicator className="mt-3" colorClassName="accent-muted-foreground" /> : undefined}
      />
    )
  }

  return (
    // The tab bar already keeps clear of the bottom
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <View className="flex-row items-center gap-1 px-3 py-3">
        <MenuButton />
        <Text role="heading" className="flex-1 text-2xl font-semibold">Messages</Text>
      </View>
      {content()}
    </SafeAreaView>
  )
}
