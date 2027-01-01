import { api } from '@junto/web/convex/_generated/api'
import { useMutation } from 'convex/react'
import { useState } from 'react'
import { ActivityIndicator, Alert, Modal, View } from 'react-native'

import { PodJoinForm } from '@/components/pod-join-form'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

type Props = {
  podId: string
  pod: {
    title: string
    // Written by the pod's owner. Empty for none
    joinMessage: string
    participants: number
    maxParticipants: number
    // Whether the user is waiting to be let in
    requested: boolean
  }
}

/** Asks to join a pod, or takes the request back. Empty when the pod is full. */
export function PodJoinButton({ podId, pod }: Props) {
  const cancelJoinRequest = useMutation(api.podJoinRequests.cancelJoinRequest)
  const [open, setOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [canceling, setCanceling] = useState(false)

  // The pod updates by itself, which changes the button
  async function cancel() {
    setCanceling(true)
    try {
      await cancelJoinRequest({ podId })
    }
    catch {
      Alert.alert('Could not cancel your request', 'Please try again.')
    }
    setCanceling(false)
  }

  function confirmCancel() {
    Alert.alert('Cancel your request?', `You will no longer be waiting to join “${pod.title}”.`, [
      { text: 'Keep request', style: 'cancel' },
      { text: 'Cancel request', style: 'destructive', onPress: cancel },
    ])
  }

  function button() {
    if (pod.requested) {
      return (
        <View className="gap-2">
          <Button variant="outline" className="h-11" aria-busy={canceling} disabled={canceling} onPress={confirmCancel}>
            {canceling && <ActivityIndicator size="small" colorClassName="accent-foreground" />}
            <Text>Cancel Request</Text>
          </Button>
          <Text variant="muted">You can join once the pod's owner or a moderator accepts your request.</Text>
        </View>
      )
    }
    if (pod.participants >= pod.maxParticipants) return null
    return (
      <Button className="h-11" onPress={() => setOpen(true)}>
        <Text>Join Pod</Text>
      </Button>
    )
  }

  return (
    <>
      {button()}
      {/* Apart from the button, so it stays open when the pod fills up */}
      <Modal
        visible={open}
        animationType="slide"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => {
          if (!sending) setOpen(false)
        }}
      >
        <PodJoinForm
          podId={podId}
          podTitle={pod.title}
          joinMessage={pod.joinMessage}
          pending={sending}
          onPendingChange={setSending}
          onClose={() => setOpen(false)}
        />
      </Modal>
    </>
  )
}
