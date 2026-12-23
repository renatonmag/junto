<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldDescription, FieldGroup, FieldSeparator } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { signUpSchema } from '@/lib/auth-schemas'

definePageMeta({ layout: 'auth', auth: 'guest' })
useHead({ title: 'Create account · Junto' })

const route = useRoute()
const { form, errors, validate } = useZodForm(signUpSchema, { name: '', email: '', password: '', confirmPassword: '' })
const { execute, status, error } = useSignUp('email')
const pending = computed(() => status.value === 'pending')

// On success, @nuxtjs/better-auth redirects to ?redirect= or the home page
async function submit() {
  const values = validate()
  if (!values) return
  const { name, email, password } = values
  await execute({ name, email, password })
}
</script>

<template>
  <Card>
    <CardHeader class="text-center">
      <CardTitle class="font-heading text-xl">
        <h1>Create your account</h1>
      </CardTitle>
      <CardDescription>Sign up with Google or your email</CardDescription>
    </CardHeader>
    <CardContent>
      <form novalidate @submit.prevent="submit">
        <FieldGroup>
          <GoogleSignInButton />
          <FieldSeparator class="*:data-[slot=field-separator-content]:bg-card">
            Or continue with
          </FieldSeparator>
          <FormAlert v-if="error" type="error" :message="error.message" />
          <FormField v-model="form.name" label="Name" name="name" type="text" autocomplete="name" :error="errors.name" />
          <FormField v-model="form.email" label="Email" name="email" type="email" autocomplete="email" :error="errors.email" />
          <FormField v-model="form.password" label="Password" name="password" type="password" autocomplete="new-password" :error="errors.password" />
          <FormField v-model="form.confirmPassword" label="Confirm password" name="confirmPassword" type="password" autocomplete="new-password" :error="errors.confirmPassword" />
          <Button type="submit" :disabled="pending">
            <Spinner v-if="pending" />
            Create account
          </Button>
          <FieldDescription class="text-center">
            Already have an account?
            <NuxtLink :to="{ path: '/login', query: { redirect: route.query.redirect } }" class="underline underline-offset-4">Log in</NuxtLink>
          </FieldDescription>
        </FieldGroup>
      </form>
    </CardContent>
  </Card>
</template>
