import { api } from '@junto/web/convex/_generated/api'
import { PUSH_CHANNELS } from '@junto/web/convex/pushRules'
import Constants from 'expo-constants'
import * as Notifications from 'expo-notifications'
import * as SecureStore from 'expo-secure-store'

import { convex } from '@/lib/convex'

const TOKEN_KEY = 'junto_push_token'
const ASKED_KEY = 'junto_push_asked'

// Logging out doesn't wait longer than this, for example without a connection
const FORGET_TIMEOUT = 5000

// While the app is open, the counts in the tab bar already change by themselves
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
})

/** Whether the user allows push notifications. Asks them the first time. */
async function isPushAllowed() {
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync()
  if (granted || !canAskAgain || await SecureStore.getItemAsync(ASKED_KEY)) return granted
  const answer = await Notifications.requestPermissionsAsync()
  // Those who said no can still allow them in the phone's settings
  await SecureStore.setItemAsync(ASKED_KEY, 'true')
  return answer.granted
}

/** Sends the user's push notifications to this phone, if they allow them. */
export async function registerForPush() {
  try {
    // Android needs them before asking for permission and before getting the token
    await Notifications.setNotificationChannelAsync(PUSH_CHANNELS.messages, {
      name: 'Messages',
      importance: Notifications.AndroidImportance.HIGH,
    })
    await Notifications.setNotificationChannelAsync(PUSH_CHANNELS.pods, {
      name: 'Pods',
      importance: Notifications.AndroidImportance.DEFAULT,
    })
    if (!await isPushAllowed()) return
    const { data: token } = await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId,
    })
    await SecureStore.setItemAsync(TOKEN_KEY, token)
    await convex.mutation(api.push.saveToken, { token })
  }
  catch (error) {
    // The app works without them, and tries again the next time it opens
    console.warn('Could not register for push notifications', error)
  }
}

/** Stops sending the user's push notifications to this phone. Has to run before logging out. */
export async function forgetPush() {
  try {
    await Notifications.dismissAllNotificationsAsync()
    const token = await SecureStore.getItemAsync(TOKEN_KEY)
    if (!token) return
    await SecureStore.deleteItemAsync(TOKEN_KEY)
    await Promise.race([
      convex.mutation(api.push.deleteToken, { token }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timed out')), FORGET_TIMEOUT)),
    ])
  }
  catch {
    // Makes the token useless instead, so the next person doesn't see the notifications of this one
    await Notifications.unregisterForNotificationsAsync().catch(() => {})
  }
}
