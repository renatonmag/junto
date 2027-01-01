import { LogOutIcon } from 'lucide-react-native'
import { useState } from 'react'
import { ActivityIndicator } from 'react-native'

import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { authClient } from '@/lib/auth-client'
import { forgetGoogleAccount } from '@/lib/google'
import { forgetPush } from '@/lib/push'

/** Logs the user out. Goes in the menu's sheet. */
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
    <Button variant="ghost" className="h-12 justify-start gap-3 px-3 sm:h-12" aria-busy={pending} disabled={pending} onPress={logOut}>
      {pending
        ? <ActivityIndicator size="small" colorClassName="accent-foreground" />
        : <Icon as={LogOutIcon} className="size-5" />}
      <Text className="text-base font-semibold">Log out</Text>
    </Button>
  )
}
