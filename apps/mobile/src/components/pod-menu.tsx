import { useRouter } from 'expo-router'
import { InfoIcon, SettingsIcon, SlidersHorizontalIcon } from 'lucide-react-native'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { useTabPath } from '@/lib/use-tab-path'

/** The menu of a pod, for everyone in it. */
export function PodMenu({ podId }: { podId: string }) {
  const router = useRouter()
  const tabPath = useTabPath()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="ghost" className="size-11" aria-label="Pod menu">
          <Icon as={SettingsIcon} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={4} className="min-w-56 rounded-lg">
        <DropdownMenuItem className="h-12 gap-3 px-3 sm:h-12" onPress={() => router.push({ pathname: `${tabPath}/pods/[podId]/about`, params: { podId } })}>
          <Icon as={InfoIcon} />
          <Text className="text-base">About</Text>
        </DropdownMenuItem>
        <DropdownMenuItem className="h-12 gap-3 px-3 sm:h-12" onPress={() => router.push({ pathname: `${tabPath}/pods/[podId]/configuration`, params: { podId } })}>
          <Icon as={SlidersHorizontalIcon} />
          <Text className="text-base">Configuration</Text>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
