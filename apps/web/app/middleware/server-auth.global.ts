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

  // Invite links lead to the pod, which is for members. Its about page is open to everyone
  if (to.name === 'pods-podId' && to.query.invite) {
    return navigateTo({ path: `/pods/${to.params.podId}/about`, query: { invite: to.query.invite } })
  }
  return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
})
