import { type Href, Link } from 'expo-router'

import { Text } from '@/components/ui/text'

type Props = { question: string, title: string, href: Href }

export function AuthLink({ question, title, href }: Props) {
  return (
    <Text variant="muted" className="text-center">
      {question}{' '}
      <Link asChild replace href={href}>
        <Text className="text-sm underline">{title}</Text>
      </Link>
    </Text>
  )
}
