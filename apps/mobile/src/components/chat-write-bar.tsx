import { api } from '@junto/web/convex/_generated/api'
import { MAX_MESSAGE_LENGTH } from '@junto/web/convex/chatRules'
import { useMutation } from 'convex/react'
import { ConvexError } from 'convex/values'
import { SendIcon } from 'lucide-react-native'
import { useState } from 'react'
import { ActivityIndicator, View } from 'react-native'

import type { ChatTarget } from '@/components/chat-screen'
import { FormAlert } from '@/components/form-alert'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'

type Props = { target: ChatTarget, name: string }

function errorMessage(error: unknown) {
  switch (error instanceof ConvexError ? error.data?.code : undefined) {
    case 'RATE_LIMITED': return 'You are sending messages too quickly. Wait a few seconds and try again.'
    case 'DECLINED': return 'This person declined the conversation.'
    case 'TOO_LONG': return 'This message is too long. Shorten the text.'
    default: return 'Could not send the message. Please try again.'
  }
}

/** The field to write a message. */
export function ChatWriteBar({ target, name }: Props) {
  const sendMessage = useMutation(api.chats.sendMessage)
  const [text, setText] = useState('')
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string>()

  async function send() {
    const sent = text
    setPending(true)
    setMessage(undefined)
    // Right away, so the next message can be written while this one is sent
    setText('')
    try {
      await sendMessage({ chat: target, text: sent })
    }
    catch (error) {
      setMessage(errorMessage(error))
      // Puts it back, before anything written since
      setText(current => [sent, current].filter(Boolean).join('\n'))
    }
    setPending(false)
  }

  return (
    <>
      {message !== undefined && <FormAlert message={message} />}
      <View className="flex-row items-end gap-2">
        <Input
          multiline
          value={text}
          onChangeText={setText}
          maxLength={MAX_MESSAGE_LENGTH}
          accessibilityLabel={`Message to ${name}`}
          placeholder="Write a message"
          className="h-auto max-h-32 min-h-11 flex-1 py-2.5"
        />
        <Button size="icon" className="size-11" aria-label="Send" aria-busy={pending} disabled={!text.trim() || pending} onPress={send}>
          {pending
            ? <ActivityIndicator size="small" colorClassName="accent-primary-foreground" />
            : <Icon as={SendIcon} />}
        </Button>
      </View>
    </>
  )
}
