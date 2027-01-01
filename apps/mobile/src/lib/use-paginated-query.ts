import * as convexReact from 'convex/react'
import type { PaginatedQueryArgs, PaginatedQueryItem, PaginatedQueryReference, UsePaginatedQueryResult } from 'convex/react'

type Options<Query extends PaginatedQueryReference> = {
  query: Query
  args: PaginatedQueryArgs<Query> | 'skip'
  initialNumItems: number
}

type InternalResult<Item> = UsePaginatedQueryResult<Item>
  | { results: Item[], status: 'Error', isLoading: false, error: Error, loadMore: (numItems: number) => void }

// What the stable usePaginatedQuery runs on. It is exported, but left out of Convex's types,
// so check that it is still there when upgrading Convex
const { usePaginatedQueryInternal } = convexReact as unknown as {
  usePaginatedQueryInternal: <Query extends PaginatedQueryReference>(
    query: Query,
    args: PaginatedQueryArgs<Query> | 'skip',
    options: { initialNumItems: number },
    throwOnError: boolean,
  ) => { user: InternalResult<PaginatedQueryItem<Query>> }
}

/**
 * Loads a list in pages, and returns errors instead of throwing them.
 *
 * Don't use Convex's usePaginatedQuery_experimental for this. When a query that already loaded
 * starts to fail, such as a pod's posts once the user is removed from the pod, it throws outside
 * of React, where nothing can catch it, and the other queries miss that update (Convex 1.52).
 */
export function usePaginatedQuery<Query extends PaginatedQueryReference>({ query, args, initialNumItems }: Options<Query>) {
  const { user: result } = usePaginatedQueryInternal(query, args, { initialNumItems }, false)
  return {
    data: result.status === 'LoadingFirstPage' ? undefined : result.results,
    error: result.status === 'Error' ? result.error : undefined,
    canLoadMore: result.status === 'CanLoadMore',
    isLoading: result.isLoading,
    loadMore: result.loadMore,
  }
}
