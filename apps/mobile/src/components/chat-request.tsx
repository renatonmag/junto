import { api } from '@junto/web/convex/_generated/api'
import type { Id } from '@junto/web/convex/_generated/dataModel'
import { useMutation } from 'convex/react'
import { useNavigation, useRouter } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'

import { AnswerButtons, type Answer } from '@/components/answer-buttons'
import { FormAlert } from '@/components/form-alert'
import { Text } from '@/components/ui/text'

type Props = { conversationId: Id<'conversations'>, name: string }

/** Lets the user accept or decline a conversation that someone else started. */
export function ChatRequest({ conversationId, name }: Props) {
  const router = useRouter()
  const navigation = useNavigation()
  const acceptConversation = useMutation(api.chats.acceptConversation)
  const declineConversation = useMutation(api.chats.declineConversation)
  const [pending, setPending] = useState<Answer>()
  const [failed, setFailed] = useState(false)

  async function answer(choice: Answer) {
    setPending(choice)
    setFailed(false)
    try {
      // The conversation updates by itself, which removes the buttons
      await (choice === 'accept' ? acceptConversation : declineConversation)({ conversationId })
      // It's no longer in the list. The user may have left in the meantime
      if (choice === 'decline' && navigation.isFocused()) router.back()
    }
    catch {
      setFailed(true)
    }
    setPending(undefined)
  }

  return (
    <View className="gap-2">
      <Text variant="muted">{name} wants to chat with you. If you decline, they are told and can't write to you.</Text>
      <AnswerButtons pending={pending} onAnswer={answer} />
      {failed && <FormAlert message="Could not save your answer. Please try again." />}
    </View>
  )
}
