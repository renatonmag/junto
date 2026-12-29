/**
 * Which link of the navigation has the rotating line. It starts on Create Pod, moves
 * to Discover pods when that page is opened, and is off for good once that link is
 * clicked. Kept in a cookie, for this browser only, so that the server knows it too.
 */
export function useRotatingLine() {
  // 400 days is the longest that browsers allow
  return useCookie<'create' | 'discover' | 'off'>('junto-rotating-line', { default: () => 'create', maxAge: 60 * 60 * 24 * 400, sameSite: 'lax' })
}
