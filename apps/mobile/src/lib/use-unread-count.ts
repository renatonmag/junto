import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, useQuery_experimental as useQuery } from 'convex/react'

/** How many messages the user hasn't read, such as "3" or "99+". Undefined when there are none, or they can't be counted. */
export function useUnreadCount() {
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const result = useQuery({ query: api.chats.countUnread, args: isAuthenticated ? {} : 'skip' })
  return result.status === 'success' && result.data !== '0' ? result.data : undefined
}
