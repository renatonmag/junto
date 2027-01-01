import { Linking } from 'react-native'

/** Opens a link that someone wrote. Only web and email links: others could open any app. */
export function openLink(url: string) {
  if (!/^(?:https?:\/\/|mailto:)/i.test(url)) return
  Linking.openURL(url).catch((error) => {
    // No app can open it
    console.warn('Could not open the link', error)
  })
}
