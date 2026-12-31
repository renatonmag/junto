import type { api } from '@junto/web/convex/_generated/api'
import type { FunctionReturnType } from 'convex/server'
import { View } from 'react-native'

import { ProfileActions } from '@/components/profile-actions'
import { Text } from '@/components/ui/text'
import { UserAvatar } from '@/components/user-avatar'

type Profile = NonNullable<FunctionReturnType<typeof api.profiles.getProfile>>

/** Who the profile is of, above their pods. */
export function ProfileHeader({ profile }: { profile: Profile }) {
  const { name, image, handle, friendCount } = profile

  return (
    <View className="gap-4">
      <View className="flex-row items-center gap-4">
        <UserAvatar name={name} image={image} className="size-20" textClassName="text-2xl" />
        <View className="flex-1">
          <Text role="heading" className="text-2xl leading-7 font-semibold">{name}</Text>
          <Text className="text-muted-foreground">@{handle}</Text>
          <Text variant="muted" className="mt-1">{friendCount} {friendCount === 1 ? 'friend' : 'friends'}</Text>
        </View>
      </View>
      <ProfileActions handle={handle} name={name} />
      <Text role="heading" className="mt-4 text-lg font-semibold">Active pods</Text>
    </View>
  )
}
