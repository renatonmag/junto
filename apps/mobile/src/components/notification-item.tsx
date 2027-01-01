import { api } from '@junto/web/convex/_generated/api'
import { useMutation } from 'convex/react'
import type { FunctionReturnType } from 'convex/server'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'

import { Text } from '@/components/ui/text'
import { UserAvatar } from '@/components/user-avatar'
import { timeAgo } from '@/lib/time-ago'
import { cn } from '@/lib/utils'

type Notification = FunctionReturnType<typeof api.notifications.listNotifications>['page'][number]

type Props = {
  notification: Notification
}

/** What the person did, between their name and the pod's title. */
function action({ type, postTitle, isOwnPost }: Notification) {
  switch (type) {
    case 'post': return `posted “${postTitle}” in`
    case 'comment': return `${isOwnPost ? 'commented on your post' : 'also commented on'} “${postTitle}” in`
    case 'join': return 'joined'
    case 'joinRequest': return 'asked to join'
    case 'accepted': return 'accepted your request to join'
    case 'moderator': return 'made you a moderator of'
    case 'removed': return 'removed you from'
    case 'podDeleted': return 'deleted the pod'
  }
}

/** A notification, highlighted until the user taps it. Tapping it opens its pod. */
export function NotificationItem({ notification }: Props) {
  const { _id, actor, podId, podTitle, seenAt, _creationTime } = notification
  const isNew = seenAt === null
  const markSeen = useMutation(api.notifications.markSeen)
  // Null when the account no longer exists
  const name = actor?.name ?? 'Deleted user'
  const time = timeAgo(_creationTime)
  const label = `${isNew ? 'New: ' : ''}${name} ${action(notification)} ${podTitle}, ${time}`
  const className = cn('flex-row items-start gap-3 rounded-lg p-3', isNew && 'bg-primary/10')

  function onPress() {
    if (!isNew) return
    markSeen({ notificationId: _id }).catch(() => {
      // It stays highlighted, and the next tap tries again
    })
  }

  const content = (
    <>
      <UserAvatar name={name} image={actor?.image} />
      <View className="flex-1">
        <Text className="text-sm">
          <Text className="text-sm font-semibold">{name}</Text>
          {` ${action(notification)} `}
          <Text className="text-sm font-semibold">{podTitle}</Text>
        </Text>
        <Text className="text-xs text-muted-foreground">{time}</Text>
      </View>
      {isNew && <View className="mt-1.5 size-2 rounded-full bg-primary" />}
    </>
  )

  // A deleted pod leaves nothing to open, so tapping only removes the highlight
  if (podId === null) {
    if (!isNew) return <View accessible accessibilityLabel={label} className={className}>{content}</View>
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Marks it as seen"
        className={cn(className, 'active:opacity-70')}
        onPress={onPress}
      >
        {content}
      </Pressable>
    )
  }
  return (
    <Link asChild href={{ pathname: '/(tabs)/(notifications)/pods/[podId]', params: { podId } }} onPress={onPress}>
      <Pressable accessibilityLabel={label} className={cn(className, 'active:opacity-70')}>{content}</Pressable>
    </Link>
  )
}
