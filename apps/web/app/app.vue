<template>
  <div>
    <NuxtRouteAnnouncer />
    <!-- Stays in the corner while scrolling, except on small screens, where the content would go under it -->
    <AppLogo class="absolute! top-6 left-1/2 -translate-x-1/2 md:fixed! md:left-11 md:translate-x-0" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <!-- Only the browser knows whether the user has answered it -->
    <ClientOnly>
      <AnalyticsBanner />
    </ClientOnly>
  </div>
</template>
