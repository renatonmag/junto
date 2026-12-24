<script setup lang="ts">
import { BellIcon, CompassIcon, FilePenLineIcon, HeartHandshakeIcon, NewspaperIcon, PlusIcon, UsersIcon } from '@lucide/vue'
import { api } from '#convex/api'

const links = [
  { label: 'Feed', to: '/feed', icon: NewspaperIcon },
  { label: 'Discover pods', shortLabel: 'Discover', to: '/pods', icon: CompassIcon },
  { label: 'My pods', to: '/pods/mine', icon: UsersIcon },
  { label: 'Friends', to: '/friends', icon: HeartHandshakeIcon }
]

// Friend requests that wait for an answer
const { data: requests } = useConvexQuery(api.friends.countRequests, {}, { auth: 'required' })

const { data: unseen } = useConvexQuery(api.notifications.countUnseen, {}, { auth: 'required' })

const route = useRoute()
const inPods = computed(() => /^\/pods(\/|$)/.test(route.path))
const creatingPod = computed(() => /^\/pods\/create(\/|$)/.test(route.path))
const showDrafts = computed(() => creatingPod.value || route.path === '/pods/drafts')

// Icons are left out on phones, where the bar has no room for them
const iconClass = 'size-4 shrink-0 max-sm:hidden'
const linkClass = 'relative flex items-center gap-2 rounded-md px-1.5 py-1 sm:px-2 text-sm font-semibold whitespace-nowrap outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-sidebar-ring/50'
</script>

<template>
  <!-- A panel in the bottom-left corner; on small screens, a bar along the bottom -->
  <!-- Same colour as MarkdownEditor. The flat gradient lays its translucent tint over an opaque background, so content scrolling behind stays hidden -->
  <aside class="fixed bottom-0 left-0 z-40 flex w-full items-center justify-between gap-2 bg-background sm:gap-4 bg-linear-to-b from-muted/50 to-muted/50 p-3 text-sidebar-accent-foreground md:h-88 md:w-60 md:flex-col md:items-stretch md:rounded-tr-lg md:px-6 md:py-7 dark:from-input/30 dark:to-input/30">
    <nav aria-label="Main" class="flex flex-col gap-1 md:-mx-2 md:gap-4">
      <!-- The current section's actions. The space for two is kept when empty, so the links don't move -->
      <div class="flex gap-1 empty:hidden md:h-15 md:flex-col md:empty:block">
        <NuxtLink v-if="inPods" to="/pods/create" :class="[linkClass, creatingPod && 'bg-foreground/10']">
          <PlusIcon :class="iconClass" />
          Create Pod
        </NuxtLink>
        <NuxtLink v-if="showDrafts" to="/pods/drafts" :class="linkClass" active-class="bg-foreground/10">
          <FilePenLineIcon :class="iconClass" />
          Drafts
        </NuxtLink>
      </div>
      <ul class="flex sm:gap-1 md:flex-col">
        <li v-for="link in links" :key="link.to">
          <NuxtLink :to="link.to" :class="linkClass" active-class="bg-foreground/10">
            <component :is="link.icon" :class="iconClass" />
            <template v-if="link.shortLabel">
              <span class="sm:hidden">{{ link.shortLabel }}</span>
              <span class="max-sm:hidden">{{ link.label }}</span>
            </template>
            <template v-else>
              {{ link.label }}
            </template>
            <NavCount v-if="link.to === '/friends'" :count="requests" singular="request" plural="requests" />
          </NuxtLink>
        </li>
        <!-- In the bar of small screens, the bell next to the account menu replaces it -->
        <li class="max-md:hidden">
          <NuxtLink to="/notifications" :class="linkClass" active-class="bg-foreground/10">
            <BellIcon :class="iconClass" />
            Notifications
            <NavCount :count="unseen" singular="unseen" plural="unseen" />
          </NuxtLink>
        </li>
      </ul>
    </nav>
    <div class="flex min-w-0 items-center md:block">
      <NuxtLink to="/notifications" :class="[linkClass, 'md:hidden']" active-class="bg-foreground/10">
        <BellIcon class="size-5 shrink-0" />
        <span class="sr-only">Notifications</span>
        <NavCount :count="unseen" singular="unseen" plural="unseen" />
      </NuxtLink>
      <UserMenu />
    </div>
  </aside>
</template>
