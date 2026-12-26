<script setup lang="ts">
import { MessageSquarePlusIcon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { MAX_JOIN_MESSAGE_LENGTH } from '~~/convex/podRules'

// The optional message that people see when they ask to join a pod. A button until there is one
const message = defineModel<string>({ required: true })

const id = useId()
const open = ref(message.value !== '')
const textarea = useTemplateRef('textarea')

async function add() {
  open.value = true
  await nextTick()
  textarea.value?.$el.focus()
}
</script>

<template>
  <Field v-if="open">
    <div class="flex items-center gap-1.5">
      <FieldLabel :for="id">
        Join message
      </FieldLabel>
      <FieldHelp :id="`${id}-description`" label="the join message" text="People see this when they ask to join, and can write back. Leave it empty for no message." />
    </div>
    <Textarea
      :id="id"
      ref="textarea"
      v-model="message"
      name="joinMessage"
      :maxlength="MAX_JOIN_MESSAGE_LENGTH"
      placeholder="Welcome! Tell us a bit about yourself."
      :aria-describedby="`${id}-description`"
    />
  </Field>
  <Button v-else type="button" variant="outline" class="self-start" @click="add">
    <MessageSquarePlusIcon aria-hidden="true" />
    Add Join Message
  </Button>
</template>
