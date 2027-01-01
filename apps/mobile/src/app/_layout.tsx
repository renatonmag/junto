import '@/global.css'

import {
  BricolageGrotesque_400Regular,
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  useFonts,
} from '@expo-google-fonts/bricolage-grotesque'
import { ConvexBetterAuthProvider } from '@convex-dev/better-auth/react'
import { PortalHost } from '@rn-primitives/portal'
import { Stack } from 'expo-router'
import { ThemeProvider } from 'expo-router/react-navigation'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { Uniwind } from 'uniwind'

import { navigationTheme } from '@/constants/theme'
import { authClient } from '@/lib/auth-client'
import { convex } from '@/lib/convex'

SplashScreen.preventAutoHideAsync()

// The app is always dark, so the dark: classes must not depend on the device
Uniwind.setTheme('dark')

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
  })
  const { data: session, isPending } = authClient.useSession()

  // Only wait for the first check: later ones would unmount the login form
  const [sessionChecked, setSessionChecked] = useState(false)
  if (!isPending && !sessionChecked) setSessionChecked(true)

  // If the fonts fail to load, show the app with the system font
  const ready = (fontsLoaded || fontsError !== null) && sessionChecked

  useEffect(() => {
    if (ready) SplashScreen.hide()
  }, [ready])

  if (!ready) return null

  return (
    <GestureHandlerRootView>
      <ConvexBetterAuthProvider client={convex} authClient={authClient}>
        <ThemeProvider value={navigationTheme}>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Protected guard={session !== null}>
              <Stack.Screen name="(tabs)" />
            </Stack.Protected>
            <Stack.Protected guard={session === null}>
              <Stack.Screen name="login" />
              <Stack.Screen name="signup" />
            </Stack.Protected>
          </Stack>
          <PortalHost />
        </ThemeProvider>
      </ConvexBetterAuthProvider>
    </GestureHandlerRootView>
  )
}
