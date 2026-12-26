import type { RequestEvent } from 'nuxt/server'
import { serverFetch, useServerHooks } from 'nuxt/server'

/**
 * Gets the Convex token of a server-rendered page, like nuxt-convex does by
 * itself. That request can also renew the session, and nuxt-convex drops the new
 * cookies: the browser would keep the old ones, and log active users out when
 * those expire. This passes them on.
 */
export default defineNitroPlugin(() => {
  useServerHooks().hook('convex:token', async (hookEvent, ctx) => {
    // nuxt-convex types it for older versions of Nitro too
    const event = hookEvent as RequestEvent
    if (!ctx.headers.get('cookie')?.includes('session_token=')) {
      ctx.token = null
      return
    }
    const response = await serverFetch(event, '/api/auth/convex/token', { forwardHeaders: ['cookie'] })
    for (const cookie of response.headers.getSetCookie()) event.res.headers.append('set-cookie', cookie)

    if (response.ok) ctx.token = (await response.json() as unknown as { token: string }).token
    else if (response.status === 401 || response.status === 403) ctx.token = null
    // nuxt-convex logs it, and renders the page without the user's data
    else throw new Error(`The Convex token request failed with status ${response.status}`)
  })
})
