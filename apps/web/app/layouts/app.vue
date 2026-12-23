<script setup lang="ts">
// `wide` makes room for a column next to the main one
defineProps<{ wide?: boolean }>()
</script>

<template>
  <div class="min-h-svh">
    <AppSidebar />
    <main class="px-6 pt-10 pb-32 md:pb-10">
      <!-- Centred on the whole page, or as close to it as the sidebar (15rem) allows. 21rem is half of max-w-2xl, and 32rem of max-w-5xl -->
      <div
        class="mx-auto md:mr-0"
        :class="wide ? 'max-w-5xl md:ml-[max(15rem,calc(50%-32rem))]' : 'max-w-2xl md:ml-[max(15rem,calc(50%-21rem))]'"
      >
        <slot />
      </div>
    </main>
  </div>
</template>
