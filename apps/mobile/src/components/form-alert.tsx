import { Text } from '@/components/ui/text'

export function FormAlert({ message }: { message: string }) {
  return (
    <Text role="alert" className="rounded-md border border-border bg-card p-3 text-sm text-destructive">
      {message}
    </Text>
  )
}
