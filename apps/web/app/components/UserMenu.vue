<script setup lang="ts">
import { KeyRoundIcon, LogOutIcon } from '@lucide/vue'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

const { user } = useUserSession()
const { execute: signOut, status } = useSignOut()
</script>

<template>
  <DropdownMenu v-if="user">
    <DropdownMenuTrigger
      aria-label="Account menu"
      class="flex min-w-0 items-center gap-2.5 rounded-md p-2 text-left outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 data-[state=open]:bg-foreground/5 md:-mx-2"
    >
      <UserAvatar :name="user.name" :image="user.image" />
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
