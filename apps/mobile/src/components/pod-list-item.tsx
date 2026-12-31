import type { api } from '@junto/web/convex/_generated/api'
import type { FunctionReturnType } from 'convex/server'
import { Link } from 'expo-router'
import { ImageIcon } from 'lucide-react-native'
import { Image, Pressable, View } from 'react-native'

import { PodParticipants } from '@/components/pod-participants'
import { PodTags } from '@/components/pod-tags'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { useTabPath } from '@/lib/use-tab-path'

type Pod = FunctionReturnType<typeof api.pods.listMyPods>['page'][number]

export function PodListItem({ pod }: { pod: Pod }) {
  const tabPath = useTabPath()
  return (
    <Link asChild href={{ pathname: `${tabPath}/pods/[podId]`, params: { podId: pod._id } }}>
      <Pressable className="gap-3 active:opacity-70">
        {/* The title below says what this is */}
        {pod.image
          ? <Image source={{ uri: pod.image }} accessible={false} resizeMode="cover" className="aspect-video w-full rounded-md bg-input/30" />
          : (
              <View className="aspect-video w-full items-center justify-center rounded-md bg-input/30">
                <Icon as={ImageIcon} className="size-8 text-muted-foreground" />
              </View>
            )}
        <View>
          <View className="flex-row items-start justify-between gap-4">
            <Text className="flex-1 font-semibold">{pod.title}</Text>
            <PodParticipants participants={pod.participants} maxParticipants={pod.maxParticipants} />
          </View>
          {pod.excerpt !== '' && <Text variant="muted" numberOfLines={3} className="mt-1">{pod.excerpt}</Text>}
          <PodTags tags={pod.tags} className="mt-2" />
        </View>
      </Pressable>
    </Link>
  )
}
