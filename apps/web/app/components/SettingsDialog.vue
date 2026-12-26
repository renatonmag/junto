<script setup lang="ts">
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'

const open = defineModel<boolean>('open', { required: true })

const id = useId()
const streamerMode = useStreamerMode()
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Settings</DialogTitle>
        <DialogDescription>These settings apply to this browser only.</DialogDescription>
      </DialogHeader>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel :for="id">
            Streamer mode
          </FieldLabel>
          <FieldDescription :id="`${id}-description`">
            Hides your email everywhere on Juntô, so you can share your screen.
          </FieldDescription>
        </FieldContent>
        <Switch :id="id" v-model="streamerMode" :aria-describedby="`${id}-description`" />
      </Field>
    </DialogContent>
  </Dialog>
</template>
