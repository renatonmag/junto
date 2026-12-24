<script setup lang="ts">
definePageMeta({ layout: 'app', auth: 'user' })
useHead({ title: 'Friends · Junto' })
</script>

<template>
  <div>
    <h1 class="mb-6 font-heading text-2xl font-semibold">
      Friends
    </h1>
    <div class="grid gap-10">
      <section aria-labelledby="friend-requests">
        <h2 id="friend-requests" class="mb-4 font-heading text-lg font-semibold">
          Requests
        </h2>
        <FriendList requests empty-message="No requests are waiting for you." />
      </section>
      <section aria-labelledby="your-friends">
        <h2 id="your-friends" class="mb-4 font-heading text-lg font-semibold">
          Your friends
        </h2>
        <FriendList empty-message="You have no friends here yet. Open someone's profile to befriend them." />
      </section>
    </div>
  </div>
</template>
