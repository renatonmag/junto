import { api } from '@junto/web/convex/_generated/api'
import { useMutation } from 'convex/react'
import { ConvexError } from 'convex/values'
import { useState } from 'react'
import { Modal, Pressable } from 'react-native'

import { PodPostForm } from '@/components/pod-post-form'
import { Text } from '@/components/ui/text'
import { UserAvatar } from '@/components/user-avatar'
import { authClient } from '@/lib/auth-client'
import { toPostMarkdown } from '@/lib/post-markdown'

type Props = { podId: string, podTitle: string }

/** The slim bar that people tap to write a post. */
export function PodWriteBar({ podId, podTitle }: Props) {
  const { data: session } = authClient.useSession()
  const createPost = useMutation(api.posts.createPost)
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string>()

  // Kept here, so going back by accident doesn't lose the text. Cancel clears it
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')

  function clear() {
    setOpen(false)
    setTitle('')
    setText('')
    setMessage(undefined)
  }

  async function post() {
    setPending(true)
    setMessage(undefined)
    try {
      await createPost({ podId, title, text: toPostMarkdown(text) })
      // The list of posts updates by itself
      clear()
    }
    catch (error) {
      const tooLong = error instanceof ConvexError && error.data?.code === 'TOO_LONG'
      setMessage(tooLong ? 'This post is too long. Shorten the text.' : 'Could not publish this post. Please try again.')
    }
    setPending(false)
  }

  return (
    <>
      <Pressable
        role="button"
        className="flex-row items-center gap-3 rounded-xl border border-border bg-card px-4 py-2 active:bg-accent"
        onPress={() => setOpen(true)}
      >
        {session && <UserAvatar name={session.user.name} image={session.user.image} />}
        <Text className="text-muted-foreground">Write something</Text>
      </Pressable>
      <Modal
        visible={open}
        animationType="slide"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => {
          if (!pending) setOpen(false)
        }}
      >
        <PodPostForm
          podTitle={podTitle}
          title={title}
          onChangeTitle={setTitle}
          text={text}
          onChangeText={setText}
          pending={pending}
          message={message}
          onSubmit={post}
          onCancel={clear}
        />
      </Modal>
    </>
  )
}
