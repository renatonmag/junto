import type { ReactNode } from 'react'
import { KeyboardAvoidingView, ScrollView, View } from 'react-native'

import { GoogleSignInButton } from '@/components/google-sign-in-button'
import { SafeAreaView } from '@/components/safe-area-view'
import { Separator } from '@/components/ui/separator'
import { Text } from '@/components/ui/text'

type Props = { title: string, description: string, children: ReactNode }

/** The layout of the login and sign-up screens: Google first, then the email form. */
export function AuthScreen({ title, description, children }: Props) {
  return (
    <SafeAreaView className="flex-1">
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView contentContainerClassName="grow justify-center gap-5 p-6" keyboardShouldPersistTaps="handled">
          <View className="items-center gap-1.5">
            <Text role="heading" className="text-center text-2xl font-semibold">{title}</Text>
            <Text variant="muted" className="text-center">{description}</Text>
          </View>
          <GoogleSignInButton />
          <View className="flex-row items-center gap-3">
            <Separator className="w-auto flex-1" />
            <Text variant="muted">Or continue with</Text>
            <Separator className="w-auto flex-1" />
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
