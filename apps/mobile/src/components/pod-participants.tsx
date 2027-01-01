import { UsersIcon } from 'lucide-react-native'
import { View } from 'react-native'

import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

type Props = { participants: number, maxParticipants: number }

/** How many people are in a pod, and how many fit. */
export function PodParticipants({ participants, maxParticipants }: Props) {
  return (
    <View
      accessible
      accessibilityLabel={`Participants: ${participants} of ${maxParticipants}`}
      className="h-6 flex-row items-center gap-1.5"
    >
      <Icon as={UsersIcon} className="size-4 text-muted-foreground" />
      <Text variant="muted">{participants}/{maxParticipants}</Text>
    </View>
  )
}
