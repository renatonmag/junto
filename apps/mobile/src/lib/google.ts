import { GoogleOneTapSignIn, isSuccessResponse } from 'react-native-nitro-google-signin'

import { authClient } from '@/lib/auth-client'

// The client of type "Web application", also on Android: Google issues the token for
// the server, which only accepts its own client ID (GOOGLE_CLIENT_ID on Convex)
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID

/**
 * Opens Google's account picker, then logs in with the account's ID token, which
 * Better Auth verifies. Returns null when the user closes the picker.
 */
export async function signInWithGoogle() {
  if (!webClientId) throw new Error('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is missing. See apps/mobile/.env.example.')
  GoogleOneTapSignIn.configure({ webClientId })
  await GoogleOneTapSignIn.checkPlayServices()

  const response = await GoogleOneTapSignIn.presentExplicitSignIn()
  if (!isSuccessResponse(response)) return null
  return authClient.signIn.social({ provider: 'google', idToken: { token: response.data.idToken } })
}

/** Makes the device forget the account, so the next login can choose another one. */
export async function forgetGoogleAccount() {
  try {
    await GoogleOneTapSignIn.signOut()
  }
  catch (error) {
    // The user is already logged out of Junto
    console.warn('Could not clear the Google account', error)
  }
}
