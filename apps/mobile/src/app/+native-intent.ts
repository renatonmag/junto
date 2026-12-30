/**
 * Runs on every link that opens the app. Google's return has the session's cookie
 * in the link, for the auth client. This keeps it out of the navigation state.
 */
export function redirectSystemPath({ path }: { path: string, initial: boolean }) {
  return /[?&]cookie=/.test(path) ? '/login' : path
}
