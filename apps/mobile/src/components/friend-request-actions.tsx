import { api } from '@junto/web/convex/_generated/api'
import { useMutation } from 'convex/react'
import { useState } from 'react'
import { View } from 'react-native'

import { AnswerButtons, type Answer } from '@/components/answer-buttons'
import { FormAlert } from '@/components/form-alert'
import { Text } from '@/components/ui/text'

/** The answers to a friend request that the user received. */
export function FriendRequestActions({ handle, name }: { handle: string, name: string }) {
  const acceptRequest = useMutation(api.friends.acceptRequest)
  const declineRequest = useMutation(api.friends.declineRequest)
  const [pending, setPending] = useState<Answer>()
  const [failed, setFailed] = useState(false)

  async function answer(choice: Answer) {
    setPending(choice)
    setFailed(false)
    try {
      // The profile updates by itself, which removes the buttons
      await (choice === 'accept' ? acceptRequest : declineRequest)({ handle })
    }
    catch {
      setFailed(true)
    }
    setPending(undefined)
  }

  return (
    <View className="gap-2">
      <Text variant="muted">{name} sent you a friend request.</Text>
      <AnswerButtons pending={pending} onAnswer={answer} />
      {failed && <FormAlert message="Could not answer this request. Please try again." />}
    </View>
  )
}
