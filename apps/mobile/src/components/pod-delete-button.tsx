import { api } from '@junto/web/convex/_generated/api'
import { useMutation } from 'convex/react'
import { Trash2Icon } from 'lucide-react-native'
import { useState } from 'react'
import { ActivityIndicator, Alert, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

/** Deletes a pod for everyone. Only for its owner. */
export function PodDeleteButton({ podId, podTitle }: { podId: string, podTitle: string }) {
  const deletePod = useMutation(api.podSettings.deletePod)
  const [pending, setPending] = useState(false)

  // The screen then closes by itself
  async function run() {
    setPending(true)
    try {
      await deletePod({ podId })
    }
    catch {
      Alert.alert('Could not delete this pod', 'Please try again.')
    }
    setPending(false)
  }

  function confirm() {
    Alert.alert('Delete this pod?', `“${podTitle}” and all of its posts will be permanently deleted, for every participant.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: run },
    ])
  }

  return (
    <View className="gap-4 rounded-xl border border-border bg-card p-4">
      <View className="gap-1">
        <Text role="heading" className="font-medium">Delete pod</Text>
        <Text variant="muted">Deletes this pod for everyone, with all of its posts.</Text>
      </View>
      <Button variant="destructive" className="h-11" aria-busy={pending} disabled={pending} onPress={confirm}>
        {pending
          ? <ActivityIndicator size="small" colorClassName="accent-white" />
          : <Icon as={Trash2Icon} className="size-4" />}
        <Text>Delete Pod</Text>
      </Button>
    </View>
  )
}
