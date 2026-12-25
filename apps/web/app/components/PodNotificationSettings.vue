<script setup lang="ts">
import { api } from '#convex/api'
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'

const props = defineProps<{ podId: string }>()

const id = useId()
const { data: settings, error } = useConvexQuery(api.podSettings.getNotificationSettings, { podId: props.podId }, { auth: 'required' })
const { mutate: setDisabled, error: saveError } = useConvexMutation(api.podSettings.setNotificationsDisabled)

// The switch changes once this is saved. `saveError` is set when it fails
function save(disabled: boolean) {
  setDisabled({ podId: props.podId, disabled }).catch(() => {})
}
</script>

<template>
  <FormAlert v-if="error" type="error" message="Could not load your notification settings. Please try again." />
  <Spinner v-else-if="!settings" />
  <div v-else class="grid gap-4">
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel :for="id">
          Disable all notifications
        </FieldLabel>
        <FieldDescription :id="`${id}-description`">
          You won't get any notifications from this pod.
        </FieldDescription>
      </FieldContent>
      <Switch :id="id" :aria-describedby="`${id}-description`" :model-value="settings.disabled" @update:model-value="save" />
    </Field>
    <FormAlert v-if="saveError" type="error" message="Could not save this setting. Please try again." />
  </div>
</template>
