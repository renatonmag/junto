<script setup lang="ts">
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

defineOptions({ inheritAttrs: false })

// Other attributes (type, autocomplete…) go to the input
defineProps<{ label: string, error?: string }>()

const model = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
  <Field :data-invalid="!!error">
    <FieldLabel :for="id">
      {{ label }}
    </FieldLabel>
    <Input
      v-bind="$attrs"
      :id="id"
      v-model="model"
      :aria-invalid="!!error"
      :aria-describedby="error ? `${id}-error` : undefined"
    />
    <FieldError v-if="error" :id="`${id}-error`">
      {{ error }}
    </FieldError>
  </Field>
</template>
