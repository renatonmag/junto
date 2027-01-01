import { useRouter } from 'expo-router'
import { CompassIcon, MenuIcon } from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { LogOutButton } from '@/components/log-out-button'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Text } from '@/components/ui/text'
import { useTabPath } from '@/lib/use-tab-path'

/** Opens a sheet with links to the pages that have no tab, and the button to log out. */
export function MenuButton() {
  const router = useRouter()
  const tabPath = useTabPath()
  const [open, setOpen] = useState(false)

  function openDiscover() {
    setOpen(false)
    router.push(`${tabPath}/pods`)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="icon" variant="ghost" className="size-11" aria-label="Menu">
          <Icon as={MenuIcon} className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent aria-label="Menu">
        <View className="flex-1 justify-between px-3 py-4">
          <Button variant="ghost" className="h-12 justify-start gap-3 px-3 sm:h-12" role="link" onPress={openDiscover}>
            <Icon as={CompassIcon} className="size-5" />
            <Text className="text-base font-semibold">Discover pods</Text>
          </Button>
          <LogOutButton />
        </View>
      </SheetContent>
    </Sheet>
  )
}
