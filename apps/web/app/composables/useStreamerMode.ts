/**
 * Whether to hide the user's email, for people who share their screen. Kept in a
 * cookie, for this browser only, so that the server knows it too: otherwise the
 * email would show until the page hydrates.
 */
export function useStreamerMode() {
  // 400 days is the longest that browsers allow
  return useCookie<boolean>('junto-streamer-mode', { default: () => false, maxAge: 60 * 60 * 24 * 400, sameSite: 'lax' })
}
