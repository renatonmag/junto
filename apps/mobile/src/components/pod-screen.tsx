import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, useQuery_experimental as useQuery } from 'convex/react'
import { Link, useRouter } from 'expo-router'
import { ArrowLeftIcon, InfoIcon } from 'lucide-react-native'
import { ActivityIndicator, Image, View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { PodDetails } from '@/components/pod-details'
import { PodPosts } from '@/components/pod-posts'
import { SafeAreaView } from '@/components/safe-area-view'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { useTabPath } from '@/lib/use-tab-path'

type Props = {
  podId: string
  // Shows what the pod is about to its members too, instead of the posts
  about?: boolean
}

/** A pod's posts, or what it is about for those who aren't in it. Changes by itself once they are let in. */
export function PodScreen({ podId, about = false }: Props) {
  const router = useRouter()
  const tabPath = useTabPath()
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const result = useQuery({ query: api.pods.getPod, args: isAuthenticated ? { podId } : 'skip' })
  const pod = result.status === 'success' ? result.data : undefined
  const showsPosts = !about && pod?.joined === true

  function content() {
    if (result.status === 'pending') return <ActivityIndicator className="mt-6" colorClassName="accent-muted-foreground" />
    if (pod) return showsPosts ? <PodPosts podId={podId} podTitle={pod.title} /> : <PodDetails podId={podId} pod={pod} />
    return (
      <View className="p-4">
        <FormAlert message={result.status === 'error' ? 'Could not load this pod. Please try again later.' : 'This pod does not exist.'} />
      </View>
    )
  }

  return (
    // The tab bar already keeps clear of the bottom
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <View className="flex-row items-center gap-2 border-b border-border px-2 py-2">
        <Button size="icon" variant="ghost" className="size-11" aria-label="Back" onPress={() => router.back()}>
          <Icon as={ArrowLeftIcon} />
        </Button>
        {/* The details have the image and the title below */}
        {pod && !showsPosts && <Text className="flex-1 text-lg font-semibold">About</Text>}
        {pod && showsPosts && (
          <>
            {pod.image && <Image source={{ uri: pod.image }} accessible={false} className="size-9 rounded-md bg-input/30" />}
            <Text role="heading" numberOfLines={1} className="flex-1 text-lg font-semibold">{pod.title}</Text>
            <Link asChild href={{ pathname: `${tabPath}/pods/[podId]/about`, params: { podId } }}>
              <Button size="icon" variant="ghost" className="size-11" aria-label="About this pod">
                <Icon as={InfoIcon} />
              </Button>
            </Link>
          </>
        )}
      </View>
      {content()}
    </SafeAreaView>
  )
}
