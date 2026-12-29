<script setup lang="ts">
import { BellIcon, MenuIcon, UsersIcon } from '@lucide/vue'
import { api } from '#convex/api'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

const { data: requests } = prefetchOnServer(useConvexQuery(api.friends.countRequests, {}, { auth: 'required' }))
const { data: unseen } = prefetchOnServer(useConvexQuery(api.notifications.countUnseen, {}, { auth: 'required' }))

const menuOpen = ref(false)

// Also closes the menu when going back
const route = useRoute()
watch(() => route.path, () => {
  menuOpen.value = false
})

const line = useRotatingLine()
const creatingPod = computed(() => /^\/pods\/create(\/|$)/.test(route.path))
function moveLine() {
  if (line.value === 'create') line.value = 'discover'
}
if (creatingPod.value) moveLine()
let lineTimer: ReturnType<typeof setTimeout> | undefined
watch(creatingPod, (creating) => {
  if (!creating) return
  // Continues when the person leaves the page before the delay ends
  clearTimeout(lineTimer)
  lineTimer = setTimeout(moveLine, 2000)
})
onBeforeUnmount(() => clearTimeout(lineTimer))

function onDiscover() {
  if (line.value === 'discover') line.value = 'off'
}

const barItemClass = 'relative rounded-md p-2 outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 md:hidden'
</script>

<template>
  <!-- A panel in the bottom-left corner; on small screens, a bar of icons along the bottom, with the links in a sheet -->
  <!-- Same colour as MarkdownEditor. The flat gradient lays its translucent tint over an opaque background, so content scrolling behind stays hidden -->
  <aside class="fixed bottom-0 left-0 z-40 flex w-full items-center justify-between gap-2 bg-background bg-linear-to-b from-muted/50 to-muted/50 p-3 text-sidebar-accent-foreground max-md:[zoom:0.85] md:h-81 md:w-60 md:flex-col md:items-stretch md:rounded-tr-lg md:px-6 md:py-7 dark:from-input/30 dark:to-input/30">
    <AppNavigation class="-mx-2 max-md:hidden" :requests="requests" :unseen="unseen" :line="line" @discover="onDiscover" />
    <div class="flex min-w-0 items-center md:block">
      <UserMenu />
    </div>
    <NuxtLink to="/notifications" :class="barItemClass" active-class="bg-foreground/10">
      <BellIcon class="size-5" />
      <span class="sr-only">Notifications</span>
      <NavCount :count="unseen" singular="unseen" plural="unseen" corner />
    </NuxtLink>
    <NuxtLink to="/pods/mine" data-tour="my-pods" :class="barItemClass" active-class="bg-foreground/10">
      <UsersIcon class="size-5" />
      <span class="sr-only">My pods</span>
    </NuxtLink>
    <Sheet v-model:open="menuOpen">
      <SheetTrigger data-tour="menu" :class="barItemClass">
        <MenuIcon class="size-5" />
        <span class="sr-only">Menu</span>
        <!-- The link to these is inside the menu -->
        <NavCount :count="requests" singular="friend request" plural="friend requests" corner />
      </SheetTrigger>
      <SheetContent :aria-describedby="undefined">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <AppNavigation class="px-2" :requests="requests" :unseen="unseen" :line="line" @discover="onDiscover" @navigate="menuOpen = false" />
      </SheetContent>
    </Sheet>
  </aside>
</template>
