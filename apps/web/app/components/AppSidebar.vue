<script setup lang="ts">
import { CompassIcon, FilePenLineIcon, NewspaperIcon, PlusIcon, UsersIcon } from '@lucide/vue'

const links = [
  { label: 'Feed', to: '/feed', icon: NewspaperIcon },
  { label: 'Discover pods', to: '/pods', icon: CompassIcon },
  { label: 'My pods', to: '/pods/mine', icon: UsersIcon }
]

const route = useRoute()
const inPods = computed(() => /^\/pods(\/|$)/.test(route.path))
const creatingPod = computed(() => /^\/pods\/create(\/|$)/.test(route.path))
const showDrafts = computed(() => creatingPod.value || route.path === '/pods/drafts')

// Icons are left out on phones, where the bar has no room for them
const iconClass = 'size-4 shrink-0 max-sm:hidden'
const linkClass = 'flex items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold whitespace-nowrap outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-sidebar-ring/50'
</script>

<template>
  <!-- A panel in the bottom-left corner; on small screens, a bar along the bottom -->
  <!-- Same colour as MarkdownEditor. The flat gradient lays its translucent tint over an opaque background, so content scrolling behind stays hidden -->
  <aside class="fixed bottom-0 left-0 z-40 flex w-full items-center justify-between gap-4 bg-background bg-linear-to-b from-muted/50 to-muted/50 p-3 text-sidebar-accent-foreground md:h-88 md:w-60 md:flex-col md:items-stretch md:rounded-tr-lg md:px-6 md:py-7 dark:from-input/30 dark:to-input/30">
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
      <ul class="flex gap-1 md:flex-col">
        <li v-for="link in links" :key="link.to">
          <NuxtLink :to="link.to" :class="linkClass" active-class="bg-foreground/10">
            <component :is="link.icon" :class="iconClass" />
            {{ link.label }}
          </NuxtLink>
        </li>
      </ul>
    </nav>
    <UserMenu />
  </aside>
</template>
