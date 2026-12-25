// In a URL inside another one (/login?redirect=...), these can be percent-encoded, more than once
const SLASH = '(?:/|%(?:25)*2F)'
const EQUALS = '(?:=|%(?:25)*3D)'
const VALUE = '[^&#%/?"\\\\\\s]+'

// Whoever has an invite's code can join the pod
const INVITE = new RegExp(`(invite${EQUALS})${VALUE}`, 'gi')
const HANDLE = new RegExp(`(${SLASH}profile${SLASH})${VALUE}`, 'gi')

/** Removes invite codes, handles and page titles (names of people and pods) from an event's properties. */
export function redact<T extends object>(properties: T): T {
  // As text, to reach nested values, and URLs used as keys
  const text = JSON.stringify({ ...properties, title: undefined })
  return JSON.parse(text.replace(INVITE, '$1redacted').replace(HANDLE, '$1redacted'))
}
