import { ActivityIndicator, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

export type Answer = 'accept' | 'decline'

type Props = {
  // The answer that is being saved
  pending?: Answer
  onAnswer: (answer: Answer) => void
}

/** Accept and Decline, for a request from someone else. */
export function AnswerButtons({ pending, onAnswer }: Props) {
  return (
    <View className="flex-row gap-2">
      <Button className="h-11 flex-1" aria-busy={pending === 'accept'} disabled={pending !== undefined} onPress={() => onAnswer('accept')}>
        {pending === 'accept' && <ActivityIndicator size="small" colorClassName="accent-primary-foreground" />}
        <Text>Accept</Text>
      </Button>
      <Button variant="outline" className="h-11 flex-1" aria-busy={pending === 'decline'} disabled={pending !== undefined} onPress={() => onAnswer('decline')}>
        {pending === 'decline' && <ActivityIndicator size="small" colorClassName="accent-foreground" />}
        <Text>Decline</Text>
      </Button>
    </View>
  )
}
