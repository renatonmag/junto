import type { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, usePaginatedQuery_experimental as usePaginatedQuery } from 'convex/react'
import { ActivityIndicator, FlatList, View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { PodListItem } from '@/components/pod-list-item'
import { Text } from '@/components/ui/text'

const PAGE_SIZE = 20

type Props = {
  query: typeof api.pods.listMyPods | typeof api.pods.listJoinedPods
  emptyMessage: string
}

/** A list of pods that loads more of them while scrolling. */
export function PodList({ query, emptyMessage }: Props) {
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const { data: pods, error, canLoadMore, isLoading, loadMore } = usePaginatedQuery({
    query,
    args: isAuthenticated ? {} : 'skip',
    initialNumItems: PAGE_SIZE,
  })

  if (error) {
    return (
      <View className="px-6">
        <FormAlert message="Could not load the pods. Please try again later." />
      </View>
    )
  }

  return (
    <FlatList
      data={pods}
      keyExtractor={pod => pod._id}
      renderItem={({ item }) => <PodListItem pod={item} />}
      contentContainerClassName="gap-8 px-6 pt-1 pb-6"
      onEndReached={() => {
        if (canLoadMore) loadMore(PAGE_SIZE)
      }}
      ListEmptyComponent={isLoading || canLoadMore ? undefined : <Text variant="muted">{emptyMessage}</Text>}
      ListFooterComponent={isLoading ? <ActivityIndicator colorClassName="accent-muted-foreground" /> : undefined}
    />
  )
}
