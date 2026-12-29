<script setup lang="ts">
import { BellIcon, CompassIcon, FilePenLineIcon, HeartHandshakeIcon, PlusIcon, UsersIcon } from '@lucide/vue'

defineProps<{
  // Friend requests that wait for an answer
  requests?: string | null
  // Notifications that the user hasn't seen
  unseen?: string | null
}>()

// A link was followed, even if it leads to the current page
const emit = defineEmits<{ navigate: [] }>()

const links = [
  { label: 'Discover pods', to: '/pods', icon: CompassIcon, tour: 'discover' },
  { label: 'My pods', to: '/pods/mine', icon: UsersIcon, tour: 'my-pods' },
  { label: 'Friends', to: '/friends', icon: HeartHandshakeIcon },
  { label: 'Notifications', to: '/notifications', icon: BellIcon }
]

const route = useRoute()
const creatingPod = computed(() => /^\/pods\/create(\/|$)/.test(route.path))
const showDrafts = computed(() => creatingPod.value || route.path === '/pods/drafts')

// The rotating line is on Create Pod, or on Discover pods while on the Create Pod page. It moves two seconds after the page changes
const lineOnDiscover = ref(creatingPod.value)
watch(creatingPod, (creating, _, onCleanup) => {
  const timer = setTimeout(() => { lineOnDiscover.value = creating }, 2000)
  onCleanup(() => clearTimeout(timer))
})

const linkClass = 'relative flex items-center gap-2 rounded-md px-2 py-2 md:py-1 text-sm font-semibold whitespace-nowrap outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-sidebar-ring/50'
</script>

<template>
  <nav aria-label="Main" class="flex flex-col gap-4">
    <!-- In the sidebar, the space for Drafts is kept when it's hidden, so the links don't move -->
    <div class="flex flex-col gap-1 md:h-15">
      <NuxtLink to="/pods/create" data-tour="create-pod" :class="[linkClass, creatingPod && 'bg-foreground/10']" @click="emit('navigate')">
        <RotatingBorder v-if="!lineOnDiscover" />
        <PlusIcon class="size-4 shrink-0" />
        Create Pod
      </NuxtLink>
      <NuxtLink v-if="showDrafts" to="/pods/drafts" :class="linkClass" active-class="bg-foreground/10" @click="emit('navigate')">
        <FilePenLineIcon class="size-4 shrink-0" />
        Drafts
      </NuxtLink>
    </div>
    <ul class="flex flex-col gap-1">
      <li v-for="link in links" :key="link.to">
        <NuxtLink :to="link.to" :data-tour="link.tour" :class="linkClass" active-class="bg-foreground/10" @click="emit('navigate')">
          <RotatingBorder v-if="lineOnDiscover && link.to === '/pods'" />
          <component :is="link.icon" class="size-4 shrink-0" />
          {{ link.label }}
          <NavCount v-if="link.to === '/friends'" :count="requests" singular="request" plural="requests" />
          <NavCount v-else-if="link.to === '/notifications'" :count="unseen" singular="unseen" plural="unseen" />
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
