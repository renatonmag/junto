<script setup lang="ts">
import { BadgeQuestionMark } from '@lucide/vue'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

// A question mark next to a field's label, which explains the field in a tooltip.
// `id` is for the field's aria-describedby
defineProps<{ id: string, label: string, text: string }>()

const open = ref(false)
</script>

<template>
  <TooltipProvider>
    <!-- Tooltips ignore touch, so a tap opens it as a click -->
    <Tooltip v-model:open="open" disable-closing-trigger>
      <TooltipTrigger
        type="button"
        :aria-label="`About ${label}`"
        class="rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        @click="open = true"
      >
        <BadgeQuestionMark aria-hidden="true" class="size-4" />
      </TooltipTrigger>
      <TooltipContent :side-offset="4">
        {{ text }}
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
  <!-- The tooltip only exists while it's open -->
  <span :id="id" class="sr-only">{{ text }}</span>
</template>
