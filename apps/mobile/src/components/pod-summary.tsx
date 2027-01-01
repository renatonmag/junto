import type { api } from '@junto/web/convex/_generated/api'
import type { FunctionReturnType } from 'convex/server'
import { ImageIcon } from 'lucide-react-native'
import { Image, View } from 'react-native'

import { PodParticipants } from '@/components/pod-participants'
import { PodTags } from '@/components/pod-tags'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

export type PodSummaryData = FunctionReturnType<typeof api.pods.listMyPods>['page'][number]

/** A pod's image, title and the start of its description. */
export function PodSummary({ pod }: { pod: PodSummaryData }) {
  return (
    <View className="gap-3">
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
    </View>
  )
}
