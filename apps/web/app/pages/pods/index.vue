<script setup lang="ts">
import { SearchIcon } from '@lucide/vue'
import { useTimeoutFn } from '@vueuse/core'
import { api } from '#convex/api'
import { Input } from '@/components/ui/input'
import { MAX_SEARCH_LENGTH } from '~~/convex/podRules'

definePageMeta({ layout: 'app', auth: 'user' })
useHead({ title: 'Discover pods · Junto' })

// The search is in the URL, so it is still there after opening a pod and going back
const route = useRoute()
const router = useRouter()
const search = computed(() => String(route.query.q ?? '').trim())
const text = ref(search.value)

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
    <h1 class="mb-6 font-heading text-2xl font-semibold">
      Discover pods
    </h1>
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
    <PodList v-else :query="api.pods.listActivePods" empty-message="There are no pods with room right now." to-about />
  </div>
</template>
