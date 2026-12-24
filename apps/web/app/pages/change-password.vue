<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldDescription, FieldGroup } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { changePasswordSchema } from '@/lib/auth-schemas'

definePageMeta({ layout: 'auth', auth: 'user' })
useHead({ title: 'Change password · Junto' })

const { fetchSession } = useUserSession()
const { form, errors, validate, reset } = useZodForm(changePasswordSchema, { currentPassword: '', newPassword: '', confirmPassword: '' })
const { execute, status, error } = useAuthClientAction(client => client.changePassword)
const pending = computed(() => status.value === 'pending')

const errorMessage = computed(() => {
  switch (error.value?.code) {
    case 'INVALID_PASSWORD':
      return 'Your current password is incorrect.'
    case 'CREDENTIAL_ACCOUNT_NOT_FOUND':
      return 'You sign in with Google, so this account has no password to change.'
    default:
      return error.value?.message
  }
})

async function submit() {
  const values = validate()
  if (!values) return
  const { currentPassword, newPassword } = values
  await execute({ currentPassword, newPassword, revokeOtherSessions: true })
  if (status.value !== 'success') return
  reset()
  // Revoking sessions also replaces this browser's session
  await fetchSession({ force: true })
}
</script>

<template>
  <Card>
    <CardHeader class="text-center">
      <CardTitle class="font-heading text-xl">
        <h1>Change password</h1>
      </CardTitle>
      <CardDescription>This logs you out on your other devices</CardDescription>
    </CardHeader>
    <CardContent>
      <form novalidate @submit.prevent="submit">
        <FieldGroup>
          <FormAlert v-if="errorMessage" type="error" :message="errorMessage" />
          <FormAlert v-else-if="status === 'success'" type="success" message="Your password was changed." />
          <FormField v-model="form.currentPassword" label="Current password" name="currentPassword" type="password" autocomplete="current-password" :error="errors.currentPassword" />
          <FormField v-model="form.newPassword" label="New password" name="newPassword" type="password" autocomplete="new-password" :error="errors.newPassword" />
          <FormField v-model="form.confirmPassword" label="Confirm new password" name="confirmPassword" type="password" autocomplete="new-password" :error="errors.confirmPassword" />
          <Button type="submit" :disabled="pending">
            <Spinner v-if="pending" />
            Change password
          </Button>
          <FieldDescription class="text-center">
            <NuxtLink to="/pods/mine" class="underline underline-offset-4">Back to My pods</NuxtLink>
          </FieldDescription>
        </FieldGroup>
      </form>
    </CardContent>
  </Card>
</template>
