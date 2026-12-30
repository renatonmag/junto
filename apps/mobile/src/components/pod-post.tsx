import type { api } from '@junto/web/convex/_generated/api'
import { markdownExcerpt, markdownImages } from '@junto/web/convex/markdown'
import type { FunctionReturnType } from 'convex/server'
import { Image, View } from 'react-native'

import { Text } from '@/components/ui/text'
import { UserAvatar } from '@/components/user-avatar'
import { timeAgo } from '@/lib/time-ago'

type Post = FunctionReturnType<typeof api.posts.listPosts>['page'][number]

/** The start of a post, with its first image. */
export function PodPost({ post }: { post: Post }) {
  // Null when the account no longer exists
  const name = post.author?.name ?? 'Deleted user'
  const preview = markdownExcerpt(post.text)
  const [image] = markdownImages(post.text)

  return (
    <View className="gap-3 rounded-xl border border-border bg-card p-4">
      <View className="flex-row items-center gap-3">
        <UserAvatar name={name} image={post.author?.image} />
        <View className="flex-1">
          <Text numberOfLines={1} className="text-sm font-semibold">{name}</Text>
          <Text className="text-xs text-muted-foreground">{timeAgo(post._creationTime)}</Text>
        </View>
      </View>
      <Text role="heading" className="text-lg leading-6 font-semibold">{post.title}</Text>
      {(preview !== '' || image !== undefined) && (
        <View className="flex-row items-start gap-4">
          <Text variant="muted" numberOfLines={3} className="flex-1">{preview}</Text>
          {image !== undefined && <Image source={{ uri: image }} accessible={false} className="size-20 rounded-md bg-muted" />}
        </View>
      )}
    </View>
  )
}
