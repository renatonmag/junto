<script setup lang="ts">
import type { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{
  query: typeof api.pods.listAllMyPods | typeof api.pods.listMyPods | typeof api.pods.listJoinedPods | typeof api.pods.listActivePods | typeof api.profiles.listProfilePods
  // What the query needs besides the page to load
  args?: { handle: string }
  emptyMessage: string
  // Opens each pod's about page instead of the pod itself
  toAbout?: boolean
  // Adds a menu to each pod. Only for lists where the user created every pod: listAllMyPods says which ones have it
  editable?: boolean
  // For lists that visitors who aren't logged in can see too
  isPublic?: boolean
}>()

const PAGE_SIZE = 50
// The most to load at once, when jumping to a page that is far away
const MAX_LOAD_SIZE = 100

const { data: pods, status, error, isDone, isLoadingMore, loadMore } = prefetchOnServer(useConvexPaginatedQuery(props.query, props.args ?? {}, { numItems: PAGE_SIZE, auth: props.isPublic ? 'optional' : 'required' }))

// Both start at 0. `page` follows `targetPage` once that page is loaded
const targetPage = ref(0)
const page = ref(0)
const visiblePods = computed(() => pods.value.slice(page.value * PAGE_SIZE, (page.value + 1) * PAGE_SIZE))
const hasNext = computed(() => pods.value.length > (page.value + 1) * PAGE_SIZE)

watchEffect(() => {
  if (status.value !== 'success') return
  if (isDone.value) {
    // The page may not exist: the user can ask for any number, and pods can be deleted
    const lastPage = Math.max(0, Math.ceil(pods.value.length / PAGE_SIZE) - 1)
    targetPage.value = Math.min(targetPage.value, lastPage)
  } else if (!isLoadingMore.value) {
    // Loads one pod past the page, to know whether there is a next one and to open it at once
    const missing = (targetPage.value + 1) * PAGE_SIZE + 1 - pods.value.length
    if (missing > 0) loadMore(Math.min(Math.max(missing, PAGE_SIZE), MAX_LOAD_SIZE))
  }
  if (isDone.value || pods.value.length > targetPage.value * PAGE_SIZE) page.value = targetPage.value
})

const list = useTemplateRef('list')

// The buttons are below the list, so its start may be out of view
watch(page, () => {
  if (list.value && list.value.getBoundingClientRect().top < 0) list.value.scrollIntoView()
}, { flush: 'post' })
</script>

<template>
  <FormAlert v-if="error" type="error" message="Could not load the pods. Please reload the page." />
  <Spinner v-else-if="status !== 'success'" />
  <p v-else-if="!pods.length" class="text-sm text-muted-foreground">
    {{ emptyMessage }}
  </p>
  <div v-else>
    <ul ref="list" class="grid scroll-mt-10 gap-6">
      <PodListItem
        v-for="pod in visiblePods"
        :key="pod._id"
        :to="toAbout ? `/pods/${pod._id}/about` : `/pods/${pod._id}`"
        :title="pod.title"
        :image="pod.image"
        :excerpt="pod.excerpt"
        :tags="pod.tags"
        :participants="pod.participants"
        :max-participants="pod.maxParticipants"
      >
        <template v-if="editable || ('isOwner' in pod && pod.isOwner)" #actions>
          <PodActions :pod-id="pod._id" :title="pod.title" />
        </template>
      </PodListItem>
    </ul>
    <PageNavigation
      v-if="page > 0 || hasNext"
      class="mt-6"
      :page="page + 1"
      :has-next="hasNext"
      :loading="targetPage !== page"
      @go="targetPage = $event - 1"
    />
  </div>
</template>
