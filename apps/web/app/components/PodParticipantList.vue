<script setup lang="ts">
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

// Opens the list of who is in a pod. The slot is the button that opens it. Only for the pod's participants
defineProps<{ podId: string }>()
</script>

<template>
  <Dialog>
    <DialogTrigger as-child>
      <slot />
    </DialogTrigger>
    <!-- There is no description to point to -->
    <DialogContent class="max-h-[calc(100svh-4rem)] overflow-y-auto" :aria-describedby="undefined">
      <DialogHeader>
        <DialogTitle>Participants</DialogTitle>
      </DialogHeader>
      <PodParticipantItems :pod-id="podId" />
    </DialogContent>
  </Dialog>
</template>
