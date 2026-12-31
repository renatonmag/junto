import { Image, View } from 'react-native'

import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

type Props = {
  name: string
  image?: string | null
  className?: string
  // For the initials
  textClassName?: string
}

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words
  return letters.map(word => word?.charAt(0)).join('').toUpperCase()
}

/** The user's picture, or their initials. Goes next to their name, so screen readers skip it. */
export function UserAvatar({ name, image, className, textClassName }: Props) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={cn('size-10 items-center justify-center overflow-hidden rounded-full bg-foreground/10', className)}
    >
      {image
        ? <Image source={{ uri: image }} className="size-full" />
        : <Text className={cn('text-xs', textClassName)}>{initials(name)}</Text>}
    </View>
  )
}
