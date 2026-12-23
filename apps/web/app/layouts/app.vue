<template>
  <div class="min-h-svh">
    <AppSidebar />
    <main class="px-6 pt-10 pb-32 md:pb-10">
      <!-- Centred on the whole page, or as close to it as the sidebar (15rem) allows. 21rem is half of max-w-2xl -->
      <div class="mx-auto max-w-2xl md:mr-0 md:ml-[max(15rem,calc(50%-21rem))]">
        <slot />
      </div>
    </main>
  </div>
</template>
