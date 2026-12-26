<script setup lang="ts">
import type { FunctionReturnType } from 'convex/server'
import type { api } from '#convex/api'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

// Someone waiting to be let into a pod. Opens a dialog with the message they sent
defineProps<{
  request: FunctionReturnType<typeof api.podJoinRequests.listJoinRequests>[number]
  full: boolean
}>()

const open = ref(false)
</script>

<template>
  <!-- The name takes less space than usual, so the buttons stay next to it in this narrow column -->
  <PersonItem class="*:first:basis-32" :name="request.name" :image="request.image" :handle="request.handle" opens-dialog @open="open = true">
    <PodJoinRequestActions :request-id="request._id" :name="request.name" :full="full" />
    <!-- Answering the request removes it from the list, and this dialog with it -->
    <Dialog v-model:open="open">
      <DialogContent class="max-h-[calc(100svh-4rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle class="pr-8 leading-normal wrap-anywhere">
            {{ request.name }}
          </DialogTitle>
          <DialogDescription>
            Asked to join this pod.
            <NuxtLink v-if="request.handle" :to="`/profile/${request.handle}`" class="underline underline-offset-4">View profile</NuxtLink>
          </DialogDescription>
        </DialogHeader>
        <p v-if="request.message" class="min-w-0 rounded-md bg-muted p-3 whitespace-pre-line wrap-anywhere">
          {{ request.message }}
        </p>
        <p v-else class="text-muted-foreground">
          They didn't write a message.
        </p>
        <p v-if="full" class="text-muted-foreground">
          This pod is full, so nobody can be accepted right now.
        </p>
        <div class="flex flex-wrap justify-end gap-3">
          <PodJoinRequestActions :request-id="request._id" :name="request.name" :full="full" wide />
        </div>
      </DialogContent>
    </Dialog>
  </PersonItem>
</template>
