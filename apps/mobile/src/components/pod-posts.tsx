import { api } from '@junto/web/convex/_generated/api'
import { usePaginatedQuery_experimental as usePaginatedQuery } from 'convex/react'
import { ActivityIndicator, FlatList, View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { PodPost } from '@/components/pod-post'
import { PodWriteBar } from '@/components/pod-write-bar'
import { Text } from '@/components/ui/text'

const PAGE_SIZE = 20

type Props = { podId: string, podTitle: string }

/** The bar to write a post, and the pod's posts below it. Only for the pod's members. */
export function PodPosts({ podId, podTitle }: Props) {
  const { data: posts, error, canLoadMore, isLoading, loadMore } = usePaginatedQuery({
    query: api.posts.listPosts,
    args: { podId },
    initialNumItems: PAGE_SIZE,
  })

  function emptyMessage() {
    if (error) return <FormAlert message="Could not load the posts. Please try again later." />
    if (!isLoading) return <Text variant="muted">There are no posts yet.</Text>
  }

  return (
    <FlatList
      data={posts}
      keyExtractor={post => post._id}
      renderItem={({ item }) => <PodPost post={item} />}
      contentContainerClassName="gap-4 p-4"
      onEndReached={() => {
        if (canLoadMore) loadMore(PAGE_SIZE)
      }}
      ListHeaderComponent={<PodWriteBar podId={podId} podTitle={podTitle} />}
      ListEmptyComponent={<View>{emptyMessage()}</View>}
      ListFooterComponent={isLoading ? <ActivityIndicator colorClassName="accent-muted-foreground" /> : undefined}
    />
  )
}
