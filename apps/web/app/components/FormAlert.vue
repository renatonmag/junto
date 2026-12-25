<script setup lang="ts">
import { CircleAlertIcon, CircleCheckIcon } from '@lucide/vue'
import { Alert, AlertDescription } from '@/components/ui/alert'

defineProps<{ type: 'error' | 'success', message: string }>()
</script>

<template>
  <Alert :variant="type === 'error' ? 'destructive' : 'default'" :role="type === 'error' ? 'alert' : 'status'">
    <CircleAlertIcon v-if="type === 'error'" />
    <CircleCheckIcon v-else />
    <AlertDescription>{{ message }}</AlertDescription>
  </Alert>
</template>
