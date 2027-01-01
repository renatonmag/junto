import { loginSchema } from '@junto/web/app/lib/auth-schemas'
import { useState } from 'react'
import { ActivityIndicator } from 'react-native'

import { AuthLink } from '@/components/auth-link'
import { AuthScreen } from '@/components/auth-screen'
import { FormAlert } from '@/components/form-alert'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { authClient } from '@/lib/auth-client'
import { useForm } from '@/lib/use-form'

export default function LoginScreen() {
  const { field, validate } = useForm(loginSchema, { email: '', password: '' })
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string>()

  // On success, the layout replaces this screen
  async function submit() {
    const values = validate()
    if (!values) return
    setPending(true)
    setMessage(undefined)
    const { error } = await authClient.signIn.email(values)
    setPending(false)
    if (error) setMessage(error.message ?? 'Could not log in. Check your connection and try again.')
  }

  return (
    <AuthScreen title="Welcome back" description="Log in to your Junto account">
      {message !== undefined && <FormAlert message={message} />}
      <FormField label="Email" autoCapitalize="none" autoComplete="email" inputMode="email" {...field('email')} />
      <FormField label="Password" secureTextEntry autoComplete="current-password" onSubmitEditing={submit} {...field('password')} />
      <Button size="lg" aria-busy={pending} disabled={pending} onPress={submit}>
        {pending && <ActivityIndicator size="small" colorClassName="accent-primary-foreground" />}
        <Text>Log in</Text>
      </Button>
      <AuthLink question="Don't have an account?" title="Create one" href="/signup" />
    </AuthScreen>
  )
}
