<script setup lang="ts">
import { Button } from '@/components/ui/button'

const { user, ready } = useUserSession()
const signOut = useSignOut()
</script>

<template>
  <main class="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
    <h1 class="font-heading text-4xl font-semibold">
      Junto
    </h1>
    <!-- The session is only known in the browser -->
    <ClientOnly>
      <template v-if="user">
        <p class="text-muted-foreground">
          Signed in as {{ user.email }}
        </p>
        <div class="flex gap-2">
          <Button as-child variant="outline">
            <NuxtLink to="/change-password">Change password</NuxtLink>
          </Button>
          <Button :disabled="signOut.status.value === 'pending'" @click="signOut.execute()">
            Sign out
          </Button>
        </div>
      </template>
      <div v-else-if="ready" class="flex gap-2">
        <Button as-child variant="outline">
          <NuxtLink to="/login">Log in</NuxtLink>
        </Button>
        <Button as-child>
          <NuxtLink to="/signup">Create account</NuxtLink>
        </Button>
      </div>
    </ClientOnly>
  </main>
</template>
