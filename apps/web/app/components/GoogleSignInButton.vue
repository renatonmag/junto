<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

// Google signs in existing users and creates an account for new ones
const { execute, status, error } = useSignIn('social')
const pending = computed(() => status.value === 'pending')

const errorMessage = computed(() => {
  if (!error.value) return
  return error.value.code === 'PROVIDER_NOT_FOUND'
    ? 'Google sign-in is not available yet.'
    : error.value.message
})
</script>

<template>
  <div class="grid gap-3">
    <Button
      type="button"
      variant="outline"
      :disabled="pending"
      @click="execute({ provider: 'google', errorCallbackURL: '/login' })"
    >
      <Spinner v-if="pending" />
      <svg v-else viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81Z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3.01c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z" />
        <path fill="#FBBC05" d="M5.28 14.28a7.2 7.2 0 0 1 0-4.56v-3.1h-4a12 12 0 0 0 0 10.76l4-3.1Z" />
        <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.43-3.43A11.97 11.97 0 0 0 1.28 6.62l4 3.1C6.22 6.88 8.87 4.77 12 4.77Z" />
      </svg>
      Continue with Google
    </Button>
    <FormAlert v-if="errorMessage" type="error" :message="errorMessage" />
  </div>
</template>
