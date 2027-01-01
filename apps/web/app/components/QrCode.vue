<script setup lang="ts">
import { encode } from 'uqr'

const props = defineProps<{ text: string, label: string }>()

// The border is the empty space that cameras need around the code
const code = computed(() => encode(props.text, { border: 3 }))
const path = computed(() => code.value.data
  .flatMap((row, y) => row.map((dark, x) => dark ? `M${x} ${y}h1v1h-1z` : ''))
  .join(''))
</script>

<template>
  <!-- Always black on white: not every camera reads it the other way around -->
  <svg role="img" :aria-label="label" :viewBox="`0 0 ${code.size} ${code.size}`" shape-rendering="crispEdges" class="rounded-md bg-white">
    <path :d="path" fill="black" />
  </svg>
</template>
