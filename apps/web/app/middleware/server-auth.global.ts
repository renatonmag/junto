/**
 * The guard of server-rendered pages. The one of @nuxtjs/better-auth does nothing
 * on the server with `clientOnly`, and redirecting while hydrating would break the
 * page. This also gives every page its session, so that both render the same. Pages
 * that are open to everyone need it too: they show more to logged-in users.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.client) return

  const { loggedIn, fetchSession } = useUserSession()
  await fetchSession()
  if (to.meta.auth !== 'user' || loggedIn.value) return

  // The pod's page is for members. Its about page is open to everyone, and has the preview that
  // other apps show for a link. Links to a post are for members, who have to log in
  if (to.name === 'pods-podId' && !to.query.post) {
    return navigateTo({ path: `/pods/${to.params.podId}/about`, query: { invite: to.query.invite } })
  }
  return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
})
