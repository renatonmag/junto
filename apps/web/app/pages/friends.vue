<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

definePageMeta({ layout: 'app', auth: 'user' })
useHead({ title: 'Friends · Junto' })
</script>

<template>
  <div>
    <h1 class="sr-only">
      Friends
    </h1>
    <!-- Both lists stay mounted, so switching tabs doesn't load them again -->
    <Tabs default-value="requests" :unmount-on-hide="false" class="gap-6">
      <TabsList>
        <TabsTrigger value="requests" class="px-4">
          Requests
        </TabsTrigger>
        <TabsTrigger value="friends" class="px-4">
          My Friends
        </TabsTrigger>
      </TabsList>
      <TabsContent value="requests">
        <FriendList requests empty-message="No requests are waiting for you." />
      </TabsContent>
      <TabsContent value="friends">
        <FriendList empty-message="You have no friends here yet. Open someone's profile to befriend them." />
      </TabsContent>
    </Tabs>
  </div>
</template>
