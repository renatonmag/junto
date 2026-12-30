import { type TextInputProps, View } from 'react-native'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

type Props = Omit<TextInputProps, 'className'> & { label: string, error?: string }

export function FormField({ label, error, ...input }: Props) {
  return (
    <View className="gap-2">
      <Label>{label}</Label>
      <Input
        accessibilityLabel={label}
        accessibilityHint={error}
        className={cn('h-11 sm:h-10', error !== undefined && 'border-destructive dark:border-destructive')}
        {...input}
      />
      {error !== undefined && <Text accessibilityLiveRegion="polite" className="text-sm text-destructive">{error}</Text>}
    </View>
  )
}
