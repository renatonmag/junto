const UNITS = [
  ['y', 365 * 24 * 60 * 60 * 1000],
  ['mo', 30 * 24 * 60 * 60 * 1000],
  ['w', 7 * 24 * 60 * 60 * 1000],
  ['d', 24 * 60 * 60 * 1000],
  ['h', 60 * 60 * 1000],
  ['min', 60 * 1000],
] as const

/** Such as "3h ago". Hermes doesn't have Intl.RelativeTimeFormat. */
export function timeAgo(time: number) {
  const elapsed = Date.now() - time
  for (const [unit, length] of UNITS) {
    if (elapsed >= length) return `${Math.floor(elapsed / length)}${unit} ago`
  }
  return 'Just now'
}
