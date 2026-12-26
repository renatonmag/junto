<script setup lang="ts">
import { api } from '#convex/api'
import { Spinner } from '@/components/ui/spinner'

// Apart from the dialog, so the participants only load once it opens
const props = defineProps<{ podId: string }>()

const { data: participants, error } = useConvexQuery(api.podSettings.listParticipants, { podId: props.podId }, { auth: 'required' })
</script>

<template>
  <FormAlert v-if="error" type="error" message="Could not load the participants. Please try again." />
  <Spinner v-else-if="!participants" />
  <ul v-else class="grid min-w-0 gap-5 p-1">
    <PersonItem
      v-for="person in participants"
      :key="person.memberId ?? 'owner'"
      :name="person.name"
      :image="person.image"
      :handle="person.handle"
      :note="person.isOwner ? 'Creator' : undefined"
    >
      <PodRemoveButton v-if="person.memberId && person.canRemove" :member-id="person.memberId" :name="person.name" />
    </PersonItem>
  </ul>
</template>
