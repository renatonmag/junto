<script setup lang="ts">
const links = [
  { label: 'Feed', to: '/feed' },
  { label: 'Pods', to: '/pods' }
]

const route = useRoute()
const inPods = computed(() => /^\/pods(\/|$)/.test(route.path))

const linkClass = 'block rounded-md px-2 py-1 text-sm font-semibold whitespace-nowrap outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-sidebar-ring/50'
</script>

<template>
  <!-- A panel in the bottom-left corner; on small screens, a bar along the bottom -->
  <aside class="fixed bottom-0 left-0 z-40 flex w-full items-center justify-between gap-4 bg-sidebar-accent p-3 text-sidebar-accent-foreground md:h-88 md:w-60 md:flex-col md:items-stretch md:rounded-tr-lg md:px-6 md:py-7">
    <nav aria-label="Main" class="flex items-center gap-6 md:-mx-2 md:flex-col md:items-stretch md:gap-12">
      <!-- The current section's main action. Its space is kept when empty, so the links don't move -->
      <div class="empty:hidden md:h-7 md:empty:block">
        <NuxtLink v-if="inPods" to="/pods/create" :class="linkClass" active-class="bg-foreground/10">
          Create Pod
        </NuxtLink>
      </div>
      <ul class="flex gap-1 md:flex-col">
        <li v-for="link in links" :key="link.to">
          <NuxtLink :to="link.to" :class="linkClass" active-class="bg-foreground/10">
            {{ link.label }}
          </NuxtLink>
        </li>
      </ul>
    </nav>
    <UserMenu />
  </aside>
</template>
