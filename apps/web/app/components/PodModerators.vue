<script setup lang="ts">
import type { Id } from '~~/convex/_generated/dataModel'
import { api } from '#convex/api'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'

const props = defineProps<{ podId: string }>()

const id = useId()
const { data: members, error } = useConvexQuery(api.podSettings.listMembers, { podId: props.podId }, { auth: 'required' })
const { mutate: setModerator, error: saveError } = useConvexMutation(api.podSettings.setModerator)

// The checkbox changes once this is saved. `saveError` is set when it fails
function save(memberId: Id<'podMembers'>, isModerator: boolean) {
  setModerator({ memberId, isModerator }).catch(() => {})
}
</script>

<template>
  <FieldSet class="min-w-0 gap-3">
    <FieldLegend variant="label">
      Moderators
    </FieldLegend>
    <FieldDescription>
      Moderators can delete anyone's posts in this pod, invite people to it, accept those who ask to join, and remove participants who aren't moderators.
    </FieldDescription>
    <FormAlert v-if="error" type="error" message="Could not load the participants. Please try again." />
    <Spinner v-else-if="!members" />
    <p v-else-if="!members.length" class="text-muted-foreground">
      Nobody else has joined this pod yet.
    </p>
    <ul v-else class="grid max-h-60 gap-1 overflow-y-auto rounded-md border p-1">
      <li v-for="member in members" :key="member._id" class="min-w-0">
        <Field orientation="horizontal" class="rounded-sm px-2 hover:bg-foreground/5">
          <FieldLabel :for="`${id}-${member._id}`" class="min-w-0 items-center py-2 has-data-checked:bg-transparent">
            <UserAvatar :name="member.name" :image="member.image" aria-hidden="true" />
            <span class="truncate">{{ member.name }}</span>
          </FieldLabel>
          <Checkbox :id="`${id}-${member._id}`" :model-value="member.isModerator" @update:model-value="save(member._id, $event === true)" />
        </Field>
      </li>
    </ul>
    <FormAlert v-if="saveError" type="error" message="Could not save the moderators. Please try again." />
  </FieldSet>
</template>
