import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, useQuery_experimental as useQuery } from 'convex/react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { ArrowLeftIcon } from 'lucide-react-native'
import { ActivityIndicator, Image, View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { PodPosts } from '@/components/pod-posts'
import { SafeAreaView } from '@/components/safe-area-view'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

export default function PodScreen() {
  const { podId } = useLocalSearchParams<{ podId: string }>()
  const router = useRouter()
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const result = useQuery({ query: api.pods.getPod, args: isAuthenticated ? { podId } : 'skip' })
  const pod = result.status === 'success' ? result.data : undefined

  function content() {
    if (result.status === 'pending') return <ActivityIndicator className="mt-6" colorClassName="accent-muted-foreground" />
    if (pod?.joined) return <PodPosts podId={podId} podTitle={pod.title} />
    return (
      <View className="p-4">
        <FormAlert message={errorMessage()} />
      </View>
    )
  }

  function errorMessage() {
    if (result.status === 'error') return 'Could not load this pod. Please try again later.'
    return pod ? 'Only members can see the posts of this pod.' : 'This pod does not exist.'
  }

  return (
    // The tab bar already keeps clear of the bottom
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <View className="flex-row items-center gap-2 border-b border-border px-2 py-2">
        <Button size="icon" variant="ghost" className="size-11" aria-label="Back" onPress={() => router.back()}>
          <Icon as={ArrowLeftIcon} />
        </Button>
        {pod?.image && <Image source={{ uri: pod.image }} accessible={false} className="size-9 rounded-md bg-input/30" />}
        <Text role="heading" numberOfLines={1} className="flex-1 pr-2 text-lg font-semibold">{pod?.title}</Text>
      </View>
      {content()}
    </SafeAreaView>
  )
}
