<script setup lang="ts">
import { SearchIcon } from '@lucide/vue'
import { useTimeoutFn } from '@vueuse/core'
import { api } from '#convex/api'
import { Input } from '@/components/ui/input'
import { MAX_MAX_PARTICIPANTS, MAX_SEARCH_LENGTH } from '~~/convex/podRules'

// Open to everyone
definePageMeta({ layout: 'app', auth: false })
useHead({ title: 'Discover pods · Junto' })

const { loggedIn } = useUserSession()

// The search is in the URL, so it is still there after opening a pod and going back
const route = useRoute()
const router = useRouter()
const search = computed(() => String(route.query.q ?? '').trim())
const text = ref(search.value)

// For search engines, and for other apps when someone shares a link to this page
const description = `Find people who like the same things. Pods are small groups of up to ${MAX_MAX_PARTICIPANTS} people, about any subject.`
const { origin } = useRequestURL()
useSeoMeta({
  description,
  ogSiteName: 'Juntô',
  ogType: 'website',
  ogTitle: 'Discover pods',
  ogDescription: description,
  ogImage: `${origin}/link-preview.png`,
  twitterCard: 'summary_large_image',
  // Search engines should list this page and the pods, but not every possible search
  robots: () => search.value ? 'noindex' : undefined
})

// What this page last put in the URL
let written = search.value
const { start, stop } = useTimeoutFn(() => {
  written = text.value.trim()
  router.replace({ query: { ...route.query, q: written || undefined } })
}, 300, { immediate: false })

watch(text, (value) => {
  if (value.trim() === search.value) stop()
  else start()
})
// Changed by something else, such as the Discover link in the sidebar
watch(search, (value) => {
  if (value === written) return
  written = value
  text.value = value
})
// Otherwise it could undo the navigation
onBeforeRouteLeave(() => stop())
</script>

<template>
  <div>
    <h1 class="font-heading text-2xl font-semibold" :class="loggedIn && 'mb-6'">
      Discover pods
    </h1>
    <!-- Logged-in users already know this, and have a link to create a pod in the sidebar -->
    <p v-if="!loggedIn" class="mt-2 mb-6 text-muted-foreground">
      Small groups of up to {{ MAX_MAX_PARTICIPANTS }} people, about any subject. Join one you like, or
      <NuxtLink :to="{ path: '/signup', query: { redirect: '/pods/create' } }" class="underline underline-offset-4">start your own</NuxtLink>.
    </p>
    <div role="search" class="relative mb-6">
      <SearchIcon aria-hidden="true" class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        v-model="text"
        type="search"
        :maxlength="MAX_SEARCH_LENGTH"
        autocomplete="off"
        aria-label="Search pods"
        placeholder="Search by topic"
        class="pl-9"
      />
    </div>
    <PodSearchResults v-if="search" :text="search" />
    <PodList v-else :query="api.pods.listActivePods" empty-message="There are no pods with room right now." to-about is-public />
  </div>
</template>
