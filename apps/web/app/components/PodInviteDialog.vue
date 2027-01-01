<script setup lang="ts">
import { Share2Icon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

const props = defineProps<{
  podId: string
  podTitle: string
  // Opens the dialog by itself
  justCreated: boolean
}>()

const open = ref(false)
const showPersonal = ref(false)
onMounted(() => {
  open.value = props.justCreated
})
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <Button type="button" variant="outline" size="icon" aria-label="Invite to this pod" title="Invite to this pod">
        <Share2Icon aria-hidden="true" />
      </Button>
    </DialogTrigger>
    <DialogContent class="max-h-[calc(100svh-4rem)] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{{ justCreated ? 'Your pod is ready. Invite people!' : 'Invite to this pod' }}</DialogTitle>
        <DialogDescription>
          Anyone with this link can join without asking, until the pod is full. Removing someone from the pod turns it off.
        </DialogDescription>
      </DialogHeader>
      <!-- These only exist while the dialog is open -->
      <PodReusableInvite :pod-id="podId" :pod-title="podTitle" />
      <div class="grid min-w-0 gap-3 border-t pt-4">
        <div class="grid gap-1">
          <h3 class="font-medium">
            Invite one person
          </h3>
          <p class="text-sm text-muted-foreground">
            This link works once, even if the pod is full.
          </p>
        </div>
        <PodInviteLink v-if="showPersonal" :pod-id="podId" />
        <Button v-else type="button" variant="outline" class="justify-self-start" @click="showPersonal = true">
          Get a link for one person
        </Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
