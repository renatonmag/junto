import type { BetterAuthPlugin } from 'better-auth'

const escapeHtml = (text: string) => text
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// The script reads the link from the button, so it only has to be escaped for HTML
const page = (link: string) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Return to Juntô</title>
<style>
body { margin: 0; min-height: 100vh; display: grid; place-content: center; justify-items: center; gap: 24px; background: #090b0c; color: #f9fbfb; font: 16px sans-serif }
p { margin: 0 }
a { padding: 14px 24px; border-radius: 10px; background: #e3e7e8; color: #161b1d; font-weight: 600; text-decoration: none }
</style>
</head>
<body>
<p>You can go back to the app now.</p>
<a id="open" href="${escapeHtml(link)}">Return to Juntô</a>
<script>location.href = document.getElementById('open').href</script>
</body>
</html>`

/**
 * Chrome on Android can ignore a redirect to an app when nobody tapped on the page
 * before it, as after choosing a Google account: it loads forever. This answers with
 * a page that has a button instead. `schemes` are the ones of the app, like `junto://`.
 */
export function openMobileApp(schemes: string[]) {
  // onResponse doesn't get the request. Safe to keep here: createAuth runs for each one
  let isAndroid = false

  return {
    id: 'open-mobile-app',
    onRequest: async (request) => {
      isAndroid = /android/i.test(request.headers.get('user-agent') ?? '')
    },
    onResponse: async (response) => {
      const link = response.headers.get('location')
      if (!isAndroid || !link || !schemes.some(scheme => link.startsWith(scheme))) return

      const headers = new Headers(response.headers)
      headers.delete('location')
      headers.set('content-type', 'text/html; charset=utf-8')
      // The link has the session's cookie
      headers.set('cache-control', 'no-store')
      headers.set('referrer-policy', 'no-referrer')
      return { response: new Response(page(link), { headers }) }
    }
  } satisfies BetterAuthPlugin
}
