import { signUpSchema } from '@junto/web/app/lib/auth-schemas'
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

export default function SignUpScreen() {
  const { field, validate } = useForm(signUpSchema, { name: '', email: '', password: '', confirmPassword: '' })
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string>()

  // On success, the layout replaces this screen
  async function submit() {
    const values = validate()
    if (!values) return
    const { name, email, password } = values
    setPending(true)
    setMessage(undefined)
    const { error } = await authClient.signUp.email({ name, email, password })
    setPending(false)
    if (error) setMessage(error.message ?? 'Could not create your account. Check your connection and try again.')
  }

  return (
    <AuthScreen title="Create your account" description="Sign up with Google or your email">
      {message !== undefined && <FormAlert message={message} />}
      <FormField label="Name" autoComplete="name" {...field('name')} />
      <FormField label="Email" autoCapitalize="none" autoComplete="email" inputMode="email" {...field('email')} />
      <FormField label="Password" secureTextEntry autoComplete="new-password" {...field('password')} />
      <FormField label="Confirm password" secureTextEntry autoComplete="new-password" onSubmitEditing={submit} {...field('confirmPassword')} />
      <Button size="lg" aria-busy={pending} disabled={pending} onPress={submit}>
        {pending && <ActivityIndicator size="small" colorClassName="accent-primary-foreground" />}
        <Text>Create account</Text>
      </Button>
      <AuthLink question="Already have an account?" title="Log in" href="/login" />
    </AuthScreen>
  )
}
