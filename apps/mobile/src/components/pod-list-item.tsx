import type { api } from '@junto/web/convex/_generated/api'
import type { FunctionReturnType } from 'convex/server'
import { Link } from 'expo-router'
import { ImageIcon, UsersIcon } from 'lucide-react-native'
import { Image, Pressable, View } from 'react-native'

import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

type Pod = FunctionReturnType<typeof api.pods.listMyPods>['page'][number]

export function PodListItem({ pod }: { pod: Pod }) {
  return (
    <Link asChild href={{ pathname: '/pods/[podId]', params: { podId: pod._id } }}>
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
            <View
              accessible
              accessibilityLabel={`Participants: ${pod.participants} of ${pod.maxParticipants}`}
              className="h-6 flex-row items-center gap-1.5"
            >
              <Icon as={UsersIcon} className="size-4 text-muted-foreground" />
              <Text variant="muted">{pod.participants}/{pod.maxParticipants}</Text>
            </View>
          </View>
          {pod.excerpt !== '' && <Text variant="muted" numberOfLines={3} className="mt-1">{pod.excerpt}</Text>}
          {pod.tags.length > 0 && (
            <View className="mt-2 flex-row flex-wrap gap-1.5">
              {pod.tags.map(tag => (
                <View key={tag} className="rounded-md bg-secondary px-2 py-0.5">
                  <Text className="text-xs text-secondary-foreground">{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </Pressable>
    </Link>
  )
}
