<script setup lang="ts">
// Hovering plays the animation to its end, even if the pointer leaves before that
const playing = ref(false)
</script>

<!-- Same logo as Logo.astro in the landing page, where the animation never stops -->
<template>
  <p
    class="relative isolate w-fit cursor-default font-heading text-lg font-bold"
    :class="{ playing }"
    @mouseenter="playing = true"
    @animationend="playing = false"
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 120 56"
      class="absolute top-1/2 left-1/2 -z-10 h-14 w-30 max-w-none -translate-1/2"
    >
      <!-- Goo: the blur makes the circles' edges overlap, and the matrix makes them sharp again as one shape -->
      <filter id="goo" filterUnits="userSpaceOnUse" x="0" y="0" width="120" height="56" color-interpolation-filters="sRGB">
        <feGaussianBlur stdDeviation="5" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
      </filter>
      <g filter="url(#goo)">
        <circle class="left" cx="60" cy="28" r="20" />
        <circle class="right" cx="60" cy="28" r="16" />
      </g>
    </svg>
    <!-- Black over the white circles, white over the dark page -->
    <span class="text-white mix-blend-difference">Juntô</span>
  </p>
</template>

<style scoped>
  /* At rest, the circles stay joined */
  circle {
    fill: white;
    transform: translateX(var(--joined));
    transform-box: fill-box;
    transform-origin: center;
  }

  .left {
    --joined: -12px;
    --stretched: -18.5px;
    --apart: -22px;
  }

  .right {
    --joined: 16px;
    --stretched: 22.5px;
    --apart: 26px;
  }

  @media (prefers-reduced-motion: no-preference) {
    .playing circle {
      animation: goo 8s 4;
    }
  }

  /*
    The landing page's cycle, started from its 55% mark so that it starts and ends joined, as at rest.
    Each easing applies from its keyframe to the next one
  */
  @keyframes goo {
    /* Pull apart: the goo resists more the further it stretches */
    0% {
      transform: translateX(var(--joined));
      animation-timing-function: cubic-bezier(0.35, 0, 0.35, 1);
    }

    /* Snap: the neck breaks, and the circles spring back to round */
    30% {
      transform: translateX(var(--stretched)) scale(1.12, 0.92);
      animation-timing-function: cubic-bezier(0.2, 2.4, 0.4, 1);
    }

    /* Reach: the circles stretch towards each other until they touch */
    38%,
    50% {
      transform: translateX(var(--apart));
      animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.5);
    }

    /* Pull together: the goo resists at first, then gives in and they squeeze into one */
    57% {
      transform: translateX(var(--stretched)) scale(1.12, 0.92);
      animation-timing-function: cubic-bezier(0.75, 0, 0.3, 1.25);
    }

    88%,
    100% {
      transform: translateX(var(--joined));
    }
  }
</style>
