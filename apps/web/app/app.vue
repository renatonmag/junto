<template>
  <div>
    <NuxtRouteAnnouncer />
    <!-- Stays in the corner while scrolling, except on small screens, where the content would go under it -->
    <AppLogo class="absolute! top-6 left-11 md:fixed!" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
