<script setup lang="ts">
import { CompassIcon, InfoIcon, KeyRoundIcon, LogOutIcon, SettingsIcon, ShieldIcon, UserIcon, UserPenIcon } from '@lucide/vue'
import { api } from '#convex/api'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

const { user } = useUserSession()
const { execute: signOut, status } = useSignOut()

const { data: profile } = useConvexQuery(api.profiles.getMyProfile, {}, { auth: 'required' })
const editingProfile = useEditingProfile()
const settingsOpen = ref(false)

const startTour = useTour()
// For new users, once the dialog below is gone
onMounted(() => {
  watch(() => !!profile.value?.confirmed && profile.value.tourPending, (pending) => {
    if (pending) startTour({ automatic: true })
  }, { immediate: true, flush: 'post' })
})
</script>

<template>
  <DropdownMenu v-if="user">
    <DropdownMenuTrigger
      aria-label="Account menu"
      data-tour="account"
      class="flex min-w-0 items-center gap-2.5 rounded-md p-2 max-sm:p-1 text-left outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 data-[state=open]:bg-foreground/5 md:-mx-2"
    >
      <UserAvatar :name="user.name" :image="user.image" />
      <span class="hidden min-w-0 leading-tight md:grid">
        <span class="truncate text-sm font-semibold">{{ user.name }}</span>
        <UserEmail class="truncate text-xs" />
      </span>
    </DropdownMenuTrigger>
    <DropdownMenuContent side="top" align="end" class="min-w-44">
      <DropdownMenuItem v-if="profile" as-child>
        <NuxtLink :to="`/profile/${profile.handle}`">
          <UserIcon />
          Profile
        </NuxtLink>
      </DropdownMenuItem>
      <DropdownMenuItem v-if="profile" @select="editingProfile = true">
        <UserPenIcon />
        Edit profile
      </DropdownMenuItem>
      <DropdownMenuItem as-child>
        <NuxtLink to="/change-password">
          <KeyRoundIcon />
          Change password
        </NuxtLink>
      </DropdownMenuItem>
      <DropdownMenuItem @select="settingsOpen = true">
        <SettingsIcon />
        Settings
      </DropdownMenuItem>
      <DropdownMenuItem @select="startTour()">
        <CompassIcon />
        Show me around
      </DropdownMenuItem>
      <DropdownMenuItem as-child>
        <NuxtLink to="/credits">
          <InfoIcon />
          Credits
        </NuxtLink>
      </DropdownMenuItem>
      <DropdownMenuItem as-child>
        <NuxtLink to="/privacy">
          <ShieldIcon />
          Privacy
        </NuxtLink>
      </DropdownMenuItem>
      <DropdownMenuItem :disabled="status === 'pending'" @select="signOut()">
        <LogOutIcon />
        Log out
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  <SettingsDialog v-if="user" v-model:open="settingsOpen" />
  <!-- Opens by itself for new users, until they confirm their details -->
  <ProfileDialog v-if="user && profile && (!profile.confirmed || editingProfile)" :profile="profile" @close="editingProfile = false" />
</template>
