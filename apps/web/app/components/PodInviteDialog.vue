<script setup lang="ts">
import { Share2Icon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

defineProps<{ podId: string }>()
</script>

<template>
  <Dialog>
    <DialogTrigger as-child>
      <Button type="button" variant="outline" size="icon" aria-label="Invite to this pod" title="Invite to this pod">
        <Share2Icon aria-hidden="true" />
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Invite to this pod</DialogTitle>
        <DialogDescription>
          Each link lets one person join without asking, even if the pod is full. Create a new link for each person you invite.
        </DialogDescription>
      </DialogHeader>
      <!-- Only exists while the dialog is open -->
      <PodInviteLink :pod-id="podId" />
    </DialogContent>
  </Dialog>
</template>
