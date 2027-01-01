import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, useQuery_experimental as useQuery } from 'convex/react'
import { Link } from 'expo-router'
import { MessageCircleIcon } from 'lucide-react-native'
import { View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { FriendButton } from '@/components/friend-button'
import { FriendRequestActions } from '@/components/friend-request-actions'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { useTabPath } from '@/lib/use-tab-path'

/** What the user can do with the person on a profile. Empty on their own profile. */
export function ProfileActions({ handle, name }: { handle: string, name: string }) {
  const { isAuthenticated } = useConvexAuth()
  const tabPath = useTabPath()
  // Unlike the stable version, this one returns errors instead of throwing them
  const result = useQuery({ query: api.friends.getConnection, args: isAuthenticated ? { handle } : 'skip' })

  if (result.status === 'error') return <FormAlert message="Could not load your connection. Please try again later." />
  const connection = result.status === 'success' ? result.data : undefined
  if (!connection || connection === 'self') return null

  return (
    <View className="gap-2">
      {connection === 'received' && <FriendRequestActions handle={handle} name={name} />}
      <View className="flex-row items-start gap-2">
        {connection !== 'received' && <FriendButton handle={handle} name={name} connection={connection} />}
        <Link asChild href={{ pathname: `${tabPath}/messages/to/[handle]`, params: { handle } }}>
          <Button variant="outline" className="h-11 flex-1">
            <Icon as={MessageCircleIcon} className="size-4" />
            <Text>Message</Text>
          </Button>
        </Link>
      </View>
    </View>
  )
}
