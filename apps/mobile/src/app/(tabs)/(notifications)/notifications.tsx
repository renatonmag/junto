import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, usePaginatedQuery_experimental as usePaginatedQuery } from 'convex/react'
import { ActivityIndicator, FlatList, View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { NotificationItem } from '@/components/notification-item'
import { SafeAreaView } from '@/components/safe-area-view'
import { Text } from '@/components/ui/text'
import { useMarkNotificationsSeen } from '@/lib/use-mark-notifications-seen'

const PAGE_SIZE = 20

/** What happened in the user's pods, newest first. */
export default function NotificationsScreen() {
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const { data: notifications, error, canLoadMore, isLoading, loadMore } = usePaginatedQuery({
    query: api.notifications.listNotifications,
    args: isAuthenticated ? {} : 'skip',
    initialNumItems: PAGE_SIZE,
  })

  // Opening the screen marks everything as seen. What was new stays highlighted until the user leaves
  const firstSeenAt = useMarkNotificationsSeen()
  function isNew(seenAt: number | null) {
    return seenAt === null || (firstSeenAt !== undefined && seenAt >= firstSeenAt)
  }

  function content() {
    if (error) {
      return (
        <View className="px-6">
          <FormAlert message="Could not load your notifications. Please try again later." />
        </View>
      )
    }
    return (
      <FlatList
        data={notifications}
        // The rows also change with the time that the first ones were marked with
        extraData={firstSeenAt}
        keyExtractor={notification => notification._id}
        renderItem={({ item }) => <NotificationItem notification={item} isNew={isNew(item.seenAt)} />}
        contentContainerClassName="gap-1 px-3 pb-6"
        onEndReached={() => {
          if (canLoadMore) loadMore(PAGE_SIZE)
        }}
        ListEmptyComponent={isLoading || canLoadMore
          ? undefined
          : <Text variant="muted" className="px-3">You have no notifications yet. You'll see here what happens in your pods.</Text>}
        ListFooterComponent={isLoading ? <ActivityIndicator className="mt-3" colorClassName="accent-muted-foreground" /> : undefined}
      />
    )
  }

  return (
    // The tab bar already keeps clear of the bottom
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <View className="min-h-17 justify-center px-6 py-3">
        <Text role="heading" className="text-2xl font-semibold">Notifications</Text>
      </View>
      {content()}
    </SafeAreaView>
  )
}
