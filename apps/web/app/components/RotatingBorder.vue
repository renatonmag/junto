<script setup lang="ts">
// A line that moves around the parent, which has to be positioned and have rounded-md corners.
// A stroke can't fade along its path, so it's a stack of lines, each shorter than the one below.
// These opacities add up to an even fade, from the tail to a solid front. Lengths are percentages of the way around
const fadeSteps = 16
const borderLines = Array.from({ length: fadeSteps }, (_, i) => ({
  '--length': 40.5 - i * 1.8,
  opacity: 1 / (fadeSteps - i)
}))
</script>

<template>
  <svg class="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
    <rect v-for="(line, i) in borderLines" :key="i" class="rotating-border" pathLength="100" :style="line" />
  </svg>
</template>

<style scoped>
.rotating-border {
  x: 0.5px;
  y: 0.5px;
  width: calc(100% - 1px);
  height: calc(100% - 1px);
  rx: var(--radius-md);
  fill: none;
  stroke: var(--muted-foreground);
  stroke-width: 1px;
  /* Out of a pathLength of 100 */
  stroke-dasharray: calc(var(--length) * 1px) calc((100 - var(--length)) * 1px);
  animation: rotate-border 10s linear infinite;
}

/* Offset by the length, so all lines share the same front */
@keyframes rotate-border {
  from {
    stroke-dashoffset: calc(var(--length) * 1px);
  }
  to {
    stroke-dashoffset: calc(var(--length) * 1px - 100px);
  }
}

/* A still border, all the way around */
@media (prefers-reduced-motion: reduce) {
  .rotating-border {
    stroke-dasharray: none;
    animation: none;
  }
}
</style>
