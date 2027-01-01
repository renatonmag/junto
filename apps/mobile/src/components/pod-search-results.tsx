import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, useQuery_experimental as useQuery } from 'convex/react'
import { useState } from 'react'
import { ActivityIndicator, FlatList, View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { PodListItem } from '@/components/pod-list-item'
import { Text } from '@/components/ui/text'

/** The pods with room that match the text, best match first. */
export function PodSearchResults({ text }: { text: string }) {
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const result = useQuery({ query: api.podSearch.searchPods, args: isAuthenticated ? { text } : 'skip' })

  // The previous results stay while the next ones load, so the list doesn't flicker while typing
  const latest = result.status === 'success' ? result.data : undefined
  const [pods, setPods] = useState(latest)
  if (latest && latest !== pods) setPods(latest)

  if (result.status === 'error') {
    return (
      <View className="px-6">
        <FormAlert message="Could not search the pods. Please try again." />
      </View>
    )
  }
  if (!pods) return <ActivityIndicator className="mt-6" colorClassName="accent-muted-foreground" />

  return (
    <FlatList
      data={pods}
      keyExtractor={pod => pod._id}
      renderItem={({ item }) => <PodListItem pod={item} />}
      contentContainerClassName="gap-8 px-6 pt-1 pb-6"
      // Otherwise the first touch on a pod would only close the keyboard
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListEmptyComponent={<Text variant="muted">No pods with room match your search.</Text>}
    />
  )
}
