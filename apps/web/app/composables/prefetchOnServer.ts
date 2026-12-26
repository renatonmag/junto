/**
 * Makes the server wait for a Convex query, so its result is in the HTML. Use it
 * instead of `await`, which would also make the browser wait before opening a page,
 * without showing its spinner. `then` runs on the server once there is a result.
 */
export function prefetchOnServer<T extends PromiseLike<unknown>>(query: T, then?: () => unknown): T {
  onServerPrefetch(async () => {
    await query
    await then?.()
  })
  return query
}
