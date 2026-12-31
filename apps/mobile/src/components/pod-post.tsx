import type { api } from '@junto/web/convex/_generated/api'
import { markdownExcerpt, markdownImages } from '@junto/web/convex/markdown'
import type { FunctionReturnType } from 'convex/server'
import { Link } from 'expo-router'
import { Image, Pressable, View } from 'react-native'

import { Text } from '@/components/ui/text'
import { UserAvatar } from '@/components/user-avatar'
import { timeAgo } from '@/lib/time-ago'
import { useTabPath } from '@/lib/use-tab-path'

type Post = FunctionReturnType<typeof api.posts.listPosts>['page'][number]

/** The start of a post, with its first image. */
export function PodPost({ post }: { post: Post }) {
  const tabPath = useTabPath()
  // Null when the account no longer exists
  const name = post.author?.name ?? 'Deleted user'
  const handle = post.author?.handle
  const preview = markdownExcerpt(post.text)
  const [image] = markdownImages(post.text)

  const author = (
    <>
      <UserAvatar name={name} image={post.author?.image} />
      <View className="flex-1">
        <Text numberOfLines={1} className="text-sm font-semibold">{name}</Text>
        <Text className="text-xs text-muted-foreground">{timeAgo(post._creationTime)}</Text>
      </View>
    </>
  )

  return (
    <View className="gap-3 rounded-xl border border-border bg-card p-4">
      {handle
        ? (
            <Link asChild href={{ pathname: `${tabPath}/profile/[handle]`, params: { handle } }}>
              <Pressable accessibilityHint="Opens their profile" className="flex-row items-center gap-3 active:opacity-70">{author}</Pressable>
            </Link>
          )
        : <View className="flex-row items-center gap-3">{author}</View>}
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
