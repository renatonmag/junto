import { api } from '@junto/web/convex/_generated/api'
import { MAX_JOIN_MESSAGE_LENGTH } from '@junto/web/convex/podRules'
import { useMutation } from 'convex/react'
import { ConvexError } from 'convex/values'
import { useState } from 'react'
import { ActivityIndicator, KeyboardAvoidingView, ScrollView, View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { FormAlert } from '@/components/form-alert'
import { SafeAreaView } from '@/components/safe-area-view'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'

type Props = {
  podId: string
  podTitle: string
  // Written by the pod's owner. Empty for none
  joinMessage: string
  // Kept by the modal, which can't close while the request is sent
  pending: boolean
  onPendingChange: (pending: boolean) => void
  onClose: () => void
}

/** The content of a modal to ask to join a pod, with an optional message to those who can accept the request. */
export function PodJoinForm({ podId, podTitle, joinMessage, pending, onPendingChange, onClose }: Props) {
  const joinPod = useMutation(api.pods.joinPod)
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string>()

  async function submit() {
    onPendingChange(true)
    setError(undefined)
    try {
      await joinPod({ podId, message })
      onClose()
    }
    catch (error) {
      const full = error instanceof ConvexError && error.data?.code === 'POD_FULL'
      setError(full ? 'This pod is full now, so you can\'t ask to join.' : 'Could not send your request. Please try again.')
    }
    onPendingChange(false)
  }

  return (
    // A modal is a window of its own, so it doesn't get the app's safe area
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-background">
        <KeyboardAvoidingView behavior="padding" className="flex-1">
          <View className="flex-row items-center justify-between border-b border-border px-2 py-2">
            <Button variant="ghost" className="h-11" disabled={pending} onPress={onClose}>
              <Text>Cancel</Text>
            </Button>
            <Button className="mr-2" aria-busy={pending} disabled={pending} onPress={submit}>
              {pending && <ActivityIndicator size="small" colorClassName="accent-primary-foreground" />}
              <Text>Submit</Text>
            </Button>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 p-4">
            <View className="gap-1">
              <Text role="heading" className="text-xl font-semibold">Ask to join {podTitle}</Text>
              <Text variant="muted">The pod's owner or a moderator reads your message before accepting you.</Text>
            </View>
            {joinMessage !== '' && (
              <View className="rounded-md bg-muted p-3">
                <Text className="text-sm">{joinMessage}</Text>
              </View>
            )}
            {error !== undefined && <FormAlert message={error} />}
            <View className="gap-2">
              <Text className="text-sm font-medium">Your message (optional)</Text>
              <Input
                multiline
                textAlignVertical="top"
                value={message}
                onChangeText={setMessage}
                editable={!pending}
                maxLength={MAX_JOIN_MESSAGE_LENGTH}
                accessibilityLabel="Your message (optional)"
                className="h-auto min-h-28 py-2.5"
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
