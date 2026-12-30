<script setup lang="ts">
import { MessageCircleIcon } from '@lucide/vue'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'

// Opens the chat with the person on a profile. Empty on the user's own profile
const props = defineProps<{ handle: string }>()

const { data: connection } = prefetchOnServer(useConvexQuery(api.friends.getConnection, { handle: props.handle }, { auth: 'required' }))
const { openWith } = useChat()
</script>

<template>
  <Button v-if="connection && connection !== 'self'" type="button" variant="outline" aria-haspopup="dialog" @click="openWith(handle)">
    <MessageCircleIcon aria-hidden="true" />
    Message
  </Button>
</template>
