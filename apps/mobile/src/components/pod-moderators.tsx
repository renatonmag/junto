import type { Id } from '@junto/web/convex/_generated/dataModel'
import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, useMutation, useQuery_experimental as useQuery } from 'convex/react'
import { ActivityIndicator, Alert, Pressable, View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { Checkbox } from '@/components/ui/checkbox'
import { Text } from '@/components/ui/text'
import { UserAvatar } from '@/components/user-avatar'

/** Chooses the moderators of a pod. Only for its owner. */
export function PodModerators({ podId }: { podId: string }) {
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const result = useQuery({ query: api.podSettings.listMembers, args: isAuthenticated ? { podId } : 'skip' })
  const setModerator = useMutation(api.podSettings.setModerator)

  // The checkbox changes once this is saved
  async function save(memberId: Id<'podMembers'>, isModerator: boolean) {
    try {
      await setModerator({ memberId, isModerator })
    }
    catch {
      Alert.alert('Could not save the moderators', 'Please try again.')
    }
  }

  function list() {
    if (result.status === 'error') return <FormAlert message="Could not load the participants. Please try again later." />
    if (result.status === 'pending') return <ActivityIndicator className="self-start" colorClassName="accent-muted-foreground" />
    if (!result.data.length) return <Text variant="muted">Nobody else has joined this pod yet.</Text>
    return (
      <View className="-mx-2">
        {result.data.map(({ _id, name, image, isModerator }) => (
          // Tapping anywhere on the row works too. Screen readers only get the checkbox
          <Pressable
            key={_id}
            accessible={false}
            className="flex-row items-center gap-3 rounded-sm px-2 py-2 active:bg-accent/50"
            onPress={() => save(_id, !isModerator)}
          >
            <UserAvatar name={name} image={image} />
            <Text numberOfLines={1} className="flex-1">{name}</Text>
            {/* The default one reaches into the rows next to it */}
            <Checkbox aria-label={name} className="size-6" hitSlop={12} checked={isModerator} onCheckedChange={checked => save(_id, checked)} />
          </Pressable>
        ))}
      </View>
    )
  }

  return (
    <View className="gap-3 rounded-xl border border-border bg-card p-4">
      <View className="gap-1">
        <Text role="heading" className="font-medium">Moderators</Text>
        <Text variant="muted">
          Moderators can delete anyone's posts in this pod, invite people to it, accept those who ask to join, and remove participants who aren't moderators.
        </Text>
      </View>
      {list()}
    </View>
  )
}
