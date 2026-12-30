<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'
import { normalizeHandle } from '~~/convex/profileRules'

// Open to everyone
definePageMeta({ layout: 'app', auth: false })

const { loggedIn } = useUserSession()

const handle = normalizeHandle(String(useRoute().params.handle))
const { data: profile, error } = prefetchOnServer(useConvexQuery(api.profiles.getProfile, { handle }))

useHead({ title: () => `${profile.value?.name ?? 'Profile'} · Junto` })

// Users can change their @ while on their own profile, which moves it to another URL
const { data: myProfile } = useConvexQuery(api.profiles.getMyProfile, {}, { auth: 'required' })
watch(() => myProfile.value?.handle, (newHandle, oldHandle) => {
  if (newHandle && oldHandle === handle) navigateTo(`/profile/${newHandle}`, { replace: true })
})
</script>

<template>
  <div v-if="profile">
    <header class="mb-10 flex flex-wrap items-center gap-4">
      <UserAvatar :name="profile.name" :image="profile.image" class="size-20 *:data-[slot=avatar-fallback]:text-2xl" />
      <!-- On small screens the button goes below -->
      <div class="min-w-0 flex-1 basis-48">
        <h1 class="font-heading text-2xl font-semibold wrap-break-word">
          {{ profile.name }}
        </h1>
        <p class="wrap-break-word text-muted-foreground">
          @{{ profile.handle }}
        </p>
        <p class="mt-1 text-sm text-muted-foreground tabular-nums">
          {{ profile.friendCount }} {{ profile.friendCount === 1 ? 'friend' : 'friends' }}
        </p>
      </div>
      <div v-if="loggedIn" class="flex flex-wrap items-start gap-2">
        <FriendButton :handle="handle" :name="profile.name" />
        <MessageButton :handle="handle" />
      </div>
    </header>
    <section aria-labelledby="active-pods">
      <h2 id="active-pods" class="mb-4 font-heading text-lg font-semibold">
        Active pods
      </h2>
      <PodList :query="api.profiles.listProfilePods" :args="{ handle }" empty-message="No active pods yet." to-about is-public />
    </section>
  </div>
  <FormAlert v-else-if="error" type="error" message="Could not load this profile. Please reload the page." />
  <FormAlert v-else-if="profile === null" type="error" message="This profile does not exist." />
  <Spinner v-else />
</template>
