import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, useMutation, usePaginatedQuery_experimental as usePaginatedQuery } from 'convex/react'
import { ConvexError } from 'convex/values'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, View } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'

import { FormAlert } from '@/components/form-alert'
import { PodSummary, type PodSummaryData } from '@/components/pod-summary'
import { SwipeCard } from '@/components/swipe-card'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useTabPath } from '@/lib/use-tab-path'

const PAGE_SIZE = 20
// Loads more pods when there are fewer than this left
const MIN_LEFT = 5

/**
 * The pods that the user can ask to join, one at a time. Swiping left dismisses a pod
 * until the app restarts, and swiping right asks to join it. Tapping it opens its about page.
 */
export function PodSwiper() {
  const tabPath = useTabPath()
  const joinPod = useMutation(api.pods.joinPod)
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const { data: pods, error, canLoadMore, isLoading, loadMore } = usePaginatedQuery({
    query: api.pods.listJoinablePods,
    args: isAuthenticated ? {} : 'skip',
    initialNumItems: PAGE_SIZE,
  })
  const [dismissed, setDismissed] = useState<ReadonlySet<string>>(new Set())
  // Hides them right away. Once the request is sent, the query leaves them out too
  const [requested, setRequested] = useState<ReadonlySet<string>>(new Set())
  const exitDirection = useSharedValue(-1)
  const [currentId, setCurrentId] = useState<string>()

  const left = (pods ?? []).filter(pod => !dismissed.has(pod._id) && !requested.has(pod._id))
  // New pods come first in the list, but must not replace the one that the user is looking at
  const current = left.find(pod => pod._id === currentId) ?? left[0]
  if (current && current._id !== currentId) setCurrentId(current._id)
  const next = left.find(pod => pod !== current)

  const needsMore = canLoadMore && left.length < MIN_LEFT
  useEffect(() => {
    if (needsMore) loadMore(PAGE_SIZE)
  }, [needsMore, loadMore])

  function dismiss(podId: string) {
    exitDirection.value = -1
    setDismissed(previous => new Set(previous).add(podId))
  }

  async function join({ _id: podId, title }: PodSummaryData) {
    exitDirection.value = 1
    setRequested(previous => new Set(previous).add(podId))
    try {
      await joinPod({ podId })
    }
    catch (error) {
      // Brings the pod back. A full one is no longer in the query
      setRequested(previous => new Set([...previous].filter(id => id !== podId)))
      const full = error instanceof ConvexError && error.data?.code === 'POD_FULL'
      Alert.alert(`Could not ask to join “${title}”`, full ? 'This pod is full now.' : 'Please try again.')
    }
  }

  if (error) {
    return (
      <View className="px-6">
        <FormAlert message="Could not load the pods. Please try again later." />
      </View>
    )
  }

  function emptyContent() {
    if (isLoading || canLoadMore) return <ActivityIndicator className="mt-6" colorClassName="accent-muted-foreground" />
    if (!dismissed.size) return <Text variant="muted">There are no new pods to join right now.</Text>
    return (
      <View className="items-start gap-4">
        <Text variant="muted">You have seen all the pods that you can join.</Text>
        <Button variant="outline" className="h-11" onPress={() => setDismissed(new Set())}>
          <Text>Start over</Text>
        </Button>
      </View>
    )
  }

  return (
    <View className="flex-1 gap-4 px-6 pt-1 pb-6">
      <View className="flex-1">
        {!current && emptyContent()}
        {/* The last one is on top */}
        {[next, current].map(pod => pod && (
          <SwipeCard
            key={pod._id}
            active={pod === current}
            href={{ pathname: `${tabPath}/pods/[podId]/about`, params: { podId: pod._id } }}
            onSwipeLeft={() => dismiss(pod._id)}
            onSwipeRight={() => join(pod)}
            exitDirection={exitDirection}
          >
            <PodSummary pod={pod} />
          </SwipeCard>
        ))}
      </View>
      {/* The same as swiping, for those who can't. On the side to swipe to */}
      {current && (
        <View className="flex-row gap-3">
          <Button variant="outline" className="h-12 flex-1 sm:h-12" onPress={() => dismiss(current._id)}>
            <Text>Dismiss</Text>
          </Button>
          <Button className="h-12 flex-1 sm:h-12" onPress={() => join(current)}>
            <Text>Join</Text>
          </Button>
        </View>
      )}
    </View>
  )
}
