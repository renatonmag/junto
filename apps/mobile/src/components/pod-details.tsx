import type { api } from '@junto/web/convex/_generated/api'
import type { FunctionReturnType } from 'convex/server'
import { Image, ScrollView, View } from 'react-native'

import { MarkdownView } from '@/components/markdown-view'
import { PodJoinButton } from '@/components/pod-join-button'
import { PodParticipants } from '@/components/pod-participants'
import { PodTags } from '@/components/pod-tags'
import { Text } from '@/components/ui/text'

type Pod = NonNullable<FunctionReturnType<typeof api.pods.getPod>>

/** What a pod is about. Those who aren't in it can ask to join. */
export function PodDetails({ podId, pod }: { podId: string, pod: Pod }) {
  const { title, image, description, tags, participants, maxParticipants, joined } = pod

  return (
    <ScrollView contentContainerClassName="gap-6 px-6 pt-4 pb-6">
      {image && <Image source={{ uri: image }} accessible={false} resizeMode="cover" className="aspect-video w-full rounded-md bg-input/30" />}
      <View className="gap-3">
        <Text role="heading" className="text-3xl font-semibold">{title}</Text>
        <PodTags tags={tags} />
        <View className="flex-row items-center gap-3">
          <PodParticipants participants={participants} maxParticipants={maxParticipants} />
          {participants >= maxParticipants && <Text variant="muted">This pod is full</Text>}
        </View>
        {!joined && <PodJoinButton podId={podId} pod={pod} />}
      </View>
      <MarkdownView markdown={description} />
    </ScrollView>
  )
}
