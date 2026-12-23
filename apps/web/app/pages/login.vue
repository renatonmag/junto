<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldDescription, FieldGroup, FieldSeparator } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { loginSchema } from '@/lib/auth-schemas'

definePageMeta({ layout: 'auth', auth: 'guest' })
useHead({ title: 'Log in · Junto' })

const route = useRoute()
const { form, errors, validate } = useZodForm(loginSchema, { email: '', password: '' })
const { execute, status, error } = useSignIn('email')
const pending = computed(() => status.value === 'pending')

const errorMessage = computed(() => {
  if (error.value) return error.value.message
  // Set by Better Auth when it returns from Google without signing in
  if (status.value !== 'idle' || !route.query.error) return
  return route.query.error === 'account_not_linked'
    ? 'An account with this email already exists. Log in with your password.'
    : 'Could not log in with Google. Please try again.'
})

// On success, @nuxtjs/better-auth redirects to ?redirect= or the home page
async function submit() {
  const values = validate()
  if (values) await execute(values)
}
</script>

<template>
  <Card>
    <CardHeader class="text-center">
      <CardTitle class="font-heading text-xl">
        <h1>Welcome back</h1>
      </CardTitle>
      <CardDescription>Log in to your Junto account</CardDescription>
    </CardHeader>
    <CardContent>
      <form novalidate @submit.prevent="submit">
        <FieldGroup>
          <GoogleSignInButton />
          <FieldSeparator class="*:data-[slot=field-separator-content]:bg-card">
            Or continue with
          </FieldSeparator>
          <FormAlert v-if="errorMessage" type="error" :message="errorMessage" />
          <FormField v-model="form.email" label="Email" name="email" type="email" autocomplete="email" :error="errors.email" />
          <FormField v-model="form.password" label="Password" name="password" type="password" autocomplete="current-password" :error="errors.password" />
          <Button type="submit" :disabled="pending">
            <Spinner v-if="pending" />
            Log in
          </Button>
          <FieldDescription class="text-center">
            Don't have an account?
            <NuxtLink :to="{ path: '/signup', query: { redirect: route.query.redirect } }" class="underline underline-offset-4">Create one</NuxtLink>
          </FieldDescription>
        </FieldGroup>
      </form>
    </CardContent>
  </Card>
</template>
