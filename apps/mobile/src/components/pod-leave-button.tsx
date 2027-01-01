import { api } from '@junto/web/convex/_generated/api'
import { useMutation } from 'convex/react'
import { LogOutIcon } from 'lucide-react-native'
import { useState } from 'react'
import { ActivityIndicator, Alert, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

/** Takes the user out of a pod. For everyone in it except its owner, who can't leave it. */
export function PodLeaveButton({ podId, podTitle }: { podId: string, podTitle: string }) {
  const leavePod = useMutation(api.podSettings.leavePod)
  const [pending, setPending] = useState(false)

  // The screen then closes by itself
  async function run() {
    setPending(true)
    try {
      await leavePod({ podId })
    }
    catch {
      Alert.alert('Could not leave this pod', 'Please try again.')
    }
    setPending(false)
  }

  function confirm() {
    Alert.alert('Leave this pod?', `You will no longer be in “${podTitle}”. Your posts will stay, and you can ask to join again.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: run },
    ])
  }

  return (
    <View className="gap-4 rounded-xl border border-border bg-card p-4">
      <View className="gap-1">
        <Text role="heading" className="font-medium">Leave pod</Text>
        <Text variant="muted">Your posts will stay, and you can ask to join again.</Text>
      </View>
      <Button variant="destructive" className="h-11" aria-busy={pending} disabled={pending} onPress={confirm}>
        {pending
          ? <ActivityIndicator size="small" colorClassName="accent-white" />
          : <Icon as={LogOutIcon} className="size-4" />}
        <Text>Leave Pod</Text>
      </Button>
    </View>
  )
}
