<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{ podId: string, full: boolean }>()

const { mutate: joinPod, error, isPending } = useConvexMutation(api.pods.joinPod)

// The page's query updates by itself, which removes this button
function join() {
  // `error` is set when this fails
  joinPod({ podId: props.podId }).catch(() => {})
}
</script>

<template>
  <div class="grid justify-items-start gap-2">
    <Button type="button" :disabled="full || isPending" @click="join">
      <Spinner v-if="isPending" />
      {{ full ? 'Pod is full' : 'Join pod' }}
    </Button>
    <!-- When someone else took the last place, the button already says so -->
    <FormAlert v-if="error && !full" type="error" message="Could not join this pod. Please try again." />
  </div>
</template>
