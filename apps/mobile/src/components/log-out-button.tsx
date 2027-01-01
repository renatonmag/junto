import { LogOutIcon } from 'lucide-react-native'
import { useState } from 'react'
import { ActivityIndicator } from 'react-native'

import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { authClient } from '@/lib/auth-client'
import { forgetGoogleAccount } from '@/lib/google'
import { forgetPush } from '@/lib/push'

export function LogOutButton() {
  const [pending, setPending] = useState(false)

  // The layout then shows the login screen
  async function logOut() {
    setPending(true)
    await forgetPush()
    await authClient.signOut()
    await forgetGoogleAccount()
    setPending(false)
  }

  return (
    <Button size="icon" variant="ghost" className="size-11" aria-label="Log out" aria-busy={pending} disabled={pending} onPress={logOut}>
      {pending
        ? <ActivityIndicator size="small" colorClassName="accent-foreground" />
        : <Icon as={LogOutIcon} className="text-muted-foreground" />}
    </Button>
  )
}
