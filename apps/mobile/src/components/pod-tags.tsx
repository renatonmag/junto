import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

export function PodTags({ tags, className }: { tags: string[], className?: string }) {
  if (!tags.length) return null
  return (
    <View className={cn('flex-row flex-wrap gap-1.5', className)}>
      {tags.map(tag => (
        <View key={tag} className="rounded-md bg-secondary px-2 py-0.5">
          <Text className="text-xs text-secondary-foreground">{tag}</Text>
        </View>
      ))}
    </View>
  )
}
