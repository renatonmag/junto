<script setup lang="ts">
import { api } from '#convex/api'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

definePageMeta({ layout: 'app', auth: 'user' })
useHead({ title: 'My pods · Junto' })
</script>

<template>
  <div>
    <h1 class="sr-only">
      My pods
    </h1>
    <!-- The lists stay mounted, so switching tabs doesn't load them again -->
    <Tabs default-value="all" :unmount-on-hide="false" class="gap-6">
      <TabsList>
        <TabsTrigger value="all" class="px-4">
          All
        </TabsTrigger>
        <TabsTrigger value="created" class="px-4">
          Created
        </TabsTrigger>
        <TabsTrigger value="joined" class="px-4">
          Joined
        </TabsTrigger>
      </TabsList>
      <TabsContent value="all">
        <PodList :query="api.pods.listAllMyPods" empty-message="You haven't created or joined any pods yet." />
      </TabsContent>
      <TabsContent value="created">
        <PodList :query="api.pods.listMyPods" empty-message="You have no active pods." editable />
      </TabsContent>
      <TabsContent value="joined">
        <PodList :query="api.pods.listJoinedPods" empty-message="You haven't joined any pods yet." />
      </TabsContent>
    </Tabs>
  </div>
</template>
