import { useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { FormAlert } from '@/components/form-alert'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { signInWithGoogle } from '@/lib/google'

const FAILED = 'Could not log in with Google. Please try again.'

function errorMessage(code: string | undefined) {
  if (code === 'PROVIDER_NOT_FOUND') return 'Google sign-in is not available yet.'
  if (code === 'OAUTH_LINK_ERROR') return 'If you already have an account with this email, log in with your password.'
  return FAILED
}

/** Signs in existing users with Google, and creates an account for new ones. */
export function GoogleSignInButton() {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string>()

  // On success, the layout replaces this screen
  async function signIn() {
    setPending(true)
    setMessage(undefined)
    try {
      const result = await signInWithGoogle()
      if (result?.error) setMessage(errorMessage(result.error.code))
    }
    catch (error) {
      // Has the reason when the app isn't registered in Google Cloud
      console.warn('Google sign-in failed', error)
      setMessage(FAILED)
    }
    finally {
      setPending(false)
    }
  }

  return (
    <View className="gap-3">
      <Button size="lg" variant="outline" aria-busy={pending} disabled={pending} onPress={signIn}>
        {pending ? <ActivityIndicator size="small" colorClassName="accent-foreground" /> : <GoogleLogo />}
        <Text>Continue with Google</Text>
      </Button>
      {message !== undefined && <FormAlert message={message} />}
    </View>
  )
}

function GoogleLogo() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81Z" />
      <Path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3.01c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z" />
      <Path fill="#FBBC05" d="M5.28 14.28a7.2 7.2 0 0 1 0-4.56v-3.1h-4a12 12 0 0 0 0 10.76l4-3.1Z" />
      <Path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.43-3.43A11.97 11.97 0 0 0 1.28 6.62l4 3.1C6.22 6.88 8.87 4.77 12 4.77Z" />
    </Svg>
  )
}
