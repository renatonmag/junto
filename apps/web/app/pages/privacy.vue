<script setup lang="ts">
import { Button } from '@/components/ui/button'

// Open to everyone: the landing page links here too
definePageMeta({ layout: false, auth: false })
useHead({ title: 'Privacy · Junto' })

const { consent, answer } = useAnalytics()
const { loggedIn } = useUserSession()
</script>

<template>
  <main class="mx-auto grid max-w-2xl gap-6 px-6 pt-22 pb-32 text-sm">
    <h1 class="font-heading text-2xl font-semibold">
      Privacy
    </h1>
    <p>
      We use PostHog, an analytics service, to see how people find and use Juntô. It keeps this data in the United States. Your browser loads PostHog's settings when you open Juntô, but we only send it information about your visit once you answer the banner.
    </p>
    <section class="grid gap-2">
      <h2 class="font-heading text-lg font-semibold">
        If you accept
      </h2>
      <p>
        PostHog stores a random ID in your browser, in a cookie and in local storage. We see which pages you visit, and when you do things like create a pod, join one or write a post. We also see your type of device and browser, the site you came from, and your approximate location, based on your IP address. On the landing page, we see what you click.
      </p>
      <p>When you log in, we link this to your account's ID.</p>
    </section>
    <section class="grid gap-2">
      <h2 class="font-heading text-lg font-semibold">
        If you decline
      </h2>
      <p>
        We only store your answer. PostHog still counts visits and the same actions, but without an ID in your browser and without linking them to your account.
      </p>
    </section>
    <section class="grid gap-2">
      <h2 class="font-heading text-lg font-semibold">
        Either way
      </h2>
      <p>
        We don't send PostHog your name, your email, your @, what you write or your invite links, and we don't record your screen.
      </p>
    </section>
    <section v-if="consent" class="grid justify-items-start gap-3">
      <h2 class="font-heading text-lg font-semibold">
        Your choice
      </h2>
      <p aria-live="polite">
        {{ { granted: 'You accepted.', denied: 'You declined.', pending: 'You haven\'t answered yet.' }[consent] }}
      </p>
      <div class="flex gap-2">
        <Button v-if="consent !== 'denied'" type="button" variant="outline" @click="answer(false)">
          Decline
        </Button>
        <Button v-if="consent !== 'granted'" type="button" variant="outline" @click="answer(true)">
          Accept
        </Button>
      </div>
    </section>
    <section class="grid gap-2">
      <h2 class="font-heading text-lg font-semibold">
        Contact
      </h2>
      <p>
        Questions about your data? Write to
        <a href="mailto:magrenato9@gmail.com" class="underline underline-offset-4">magrenato9@gmail.com</a>.
      </p>
    </section>
    <NuxtLink :to="loggedIn ? '/pods/mine' : '/'" class="justify-self-start underline underline-offset-4">Back to Juntô</NuxtLink>
  </main>
</template>
