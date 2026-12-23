<script setup lang="ts">
import { KeyRoundIcon, LogOutIcon } from '@lucide/vue'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

const { user } = useUserSession()
const { execute: signOut, status } = useSignOut()

const initials = computed(() => {
  const words = user.value?.name.trim().split(/\s+/) ?? []
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words
  return letters.map(word => word?.charAt(0)).join('').toUpperCase()
})
</script>

<template>
  <DropdownMenu v-if="user">
    <DropdownMenuTrigger
      aria-label="Account menu"
      class="flex min-w-0 items-center gap-2.5 rounded-md p-2 text-left outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 data-[state=open]:bg-foreground/5 md:-mx-2"
    >
      <Avatar>
        <AvatarImage v-if="user.image" :src="user.image" alt="" referrer-policy="no-referrer" />
        <AvatarFallback class="bg-foreground/10 text-xs text-foreground">
          {{ initials }}
        </AvatarFallback>
      </Avatar>
      <span class="hidden min-w-0 leading-tight md:grid">
        <span class="truncate text-sm font-semibold">{{ user.name }}</span>
        <span class="truncate text-xs">{{ user.email }}</span>
      </span>
    </DropdownMenuTrigger>
    <DropdownMenuContent side="top" align="end" class="min-w-44">
      <DropdownMenuItem as-child>
        <NuxtLink to="/change-password">
          <KeyRoundIcon />
          Change password
        </NuxtLink>
      </DropdownMenuItem>
      <DropdownMenuItem :disabled="status === 'pending'" @select="signOut()">
        <LogOutIcon />
        Log out
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
