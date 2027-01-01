import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, useQuery_experimental as useQuery } from 'convex/react'
import type { FunctionArgs } from 'convex/server'
import { Link, useRouter } from 'expo-router'
import { ArrowLeftIcon } from 'lucide-react-native'
import { ActivityIndicator, KeyboardAvoidingView, Pressable, View } from 'react-native'

import { ChatConversation } from '@/components/chat-conversation'
import { FormAlert } from '@/components/form-alert'
import { SafeAreaView } from '@/components/safe-area-view'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { UserAvatar } from '@/components/user-avatar'
import { useTabPath } from '@/lib/use-tab-path'

/** A conversation, or the person to write to when there may not be one yet. */
export type ChatTarget = FunctionArgs<typeof api.chats.getChat>['chat']

/** The screen of a chat. Tapping the person at the top opens their profile. */
export function ChatScreen({ target }: { target: ChatTarget }) {
  const router = useRouter()
  const tabPath = useTabPath()
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const result = useQuery({ query: api.chats.getChat, args: isAuthenticated ? { chat: target } : 'skip' })
  const chat = result.status === 'success' ? result.data : undefined
  // The person is null when the account no longer exists
  const name = chat?.person?.name ?? 'Deleted account'
  const handle = chat?.person?.handle

  function content() {
    if (result.status === 'pending') return <ActivityIndicator className="mt-6" colorClassName="accent-muted-foreground" />
    if (chat) return <ChatConversation target={target} chat={chat} name={name} />
    return (
      <View className="p-4">
        <FormAlert
          message={result.status === 'error'
            ? 'Could not load this conversation. Please try again later.'
            : 'This conversation isn\'t available.'}
        />
      </View>
    )
  }

  const person = (
    <>
      <UserAvatar name={name} image={chat?.person?.image} />
      <View className="flex-1 pr-2">
        <Text role="heading" numberOfLines={1} className="font-semibold">{name}</Text>
        {handle && <Text numberOfLines={1} className="text-xs text-muted-foreground">@{handle}</Text>}
      </View>
    </>
  )

  return (
    // Outside the safe area, because it measures from the top of the screen
    <KeyboardAvoidingView behavior="padding" className="flex-1">
      {/* The tab bar already keeps clear of the bottom */}
      <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
        <View className="min-h-15 flex-row items-center gap-2 border-b border-border px-2 py-2">
          <Button size="icon" variant="ghost" className="size-11" aria-label="Back" onPress={() => router.back()}>
            <Icon as={ArrowLeftIcon} />
          </Button>
          {chat && (handle
            ? (
                <Link asChild href={{ pathname: `${tabPath}/profile/[handle]`, params: { handle } }}>
                  <Pressable accessibilityHint="Opens their profile" className="flex-1 flex-row items-center gap-2 active:opacity-70">{person}</Pressable>
                </Link>
              )
            : person)}
        </View>
        {content()}
      </SafeAreaView>
    </KeyboardAvoidingView>
  )
}
