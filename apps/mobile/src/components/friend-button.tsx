import { api } from '@junto/web/convex/_generated/api'
import { useMutation } from 'convex/react'
import { ClockIcon, UserCheckIcon, UserPlusIcon } from 'lucide-react-native'
import { useState } from 'react'
import { ActivityIndicator, Alert } from 'react-native'

import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

type Props = {
  handle: string
  name: string
  connection: 'none' | 'requested' | 'friends'
}

const LOOKS = {
  none: { icon: UserPlusIcon, label: 'BeFriend' },
  requested: { icon: ClockIcon, label: 'Request sent' },
  friends: { icon: UserCheckIcon, label: 'Friends' },
}

/** Asks someone to be friends. Afterwards it shows that, and tapping it takes it back. */
export function FriendButton({ handle, name, connection }: Props) {
  const sendRequest = useMutation(api.friends.sendRequest)
  const cancelRequest = useMutation(api.friends.cancelRequest)
  const removeFriend = useMutation(api.friends.removeFriend)
  const [pending, setPending] = useState(false)

  // The profile updates by itself, which changes the button
  async function run(change: typeof sendRequest | typeof cancelRequest | typeof removeFriend, errorMessage: string) {
    setPending(true)
    try {
      await change({ handle })
    }
    catch {
      Alert.alert(errorMessage, 'Please try again.')
    }
    setPending(false)
  }

  function onPress() {
    switch (connection) {
      case 'none': return run(sendRequest, 'Could not send the request')
      case 'requested': return Alert.alert('Cancel this request?', `${name} will no longer see your friend request. You can send another one later.`, [
        // Not "Cancel", which could also mean canceling the request
        { text: 'Keep request', style: 'cancel' },
        { text: 'Cancel request', style: 'destructive', onPress: () => run(cancelRequest, 'Could not cancel the request') },
      ])
      case 'friends': return Alert.alert('Remove this friend?', `You and ${name} will no longer be friends. To undo this, one of you has to send a new request.`, [
        { text: 'Keep friend', style: 'cancel' },
        { text: 'Remove friend', style: 'destructive', onPress: () => run(removeFriend, 'Could not remove this friend') },
      ])
    }
  }

  const { icon, label } = LOOKS[connection]
  const isNew = connection === 'none'

  return (
    <Button variant={isNew ? 'default' : 'outline'} className="h-11 flex-1" aria-busy={pending} disabled={pending} onPress={onPress}>
      {pending
        ? <ActivityIndicator size="small" colorClassName={isNew ? 'accent-primary-foreground' : 'accent-foreground'} />
        : <Icon as={icon} className="size-4" />}
      <Text>{label}</Text>
    </Button>
  )
}
