<script setup lang="ts">
definePageMeta({ layout: 'app', auth: 'user' })
useHead({ title: 'Credits · Junto' })

const linkClass = 'underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

// Keep in sync with NOTICE.md, and with the sources in scripts/loadDictionary.ts
const sources = [
  {
    name: 'FrequencyWords, by Hermit Dave',
    url: 'https://github.com/hermitdave/FrequencyWords',
    licence: 'CC BY-SA 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    use: 'How common each English and Brazilian Portuguese word is. Based on subtitles from OpenSubtitles.org. We only kept words that are in the dictionaries below, left out offensive ones, and use the counts to order suggestions. The resulting list has the same licence.'
  },
  {
    name: 'VERO, by Raimundo Santos Moura and contributors',
    url: 'https://github.com/wooorm/dictionaries/tree/main/dictionaries/pt',
    licence: 'LGPL 3.0 or MPL 2.0',
    licenceUrl: 'https://www.mozilla.org/MPL/2.0/',
    use: 'The Brazilian Portuguese spelling dictionary.'
  },
  {
    name: 'SCOWL, by Kevin Atkinson and contributors',
    url: 'https://github.com/wooorm/dictionaries/tree/main/dictionaries/en',
    licence: 'MIT and BSD',
    licenceUrl: 'https://github.com/wooorm/dictionaries/blob/main/dictionaries/en/license',
    use: 'The American and British English spelling dictionaries.'
  },
  {
    name: 'List of Dirty, Naughty, Obscene, and Otherwise Bad Words, by LDNOOBW',
    url: 'https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words',
    licence: 'CC BY 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    use: 'Words that we never suggest. We changed which words are on it.'
  }
]
</script>

<template>
  <div>
    <h1 class="mb-2 font-heading text-2xl font-semibold">
      Credits
    </h1>
    <p class="mb-6 text-sm text-muted-foreground">
      The spelling notes and suggestions for tags use these open word lists.
    </p>
    <ul class="grid gap-6">
      <li v-for="source in sources" :key="source.name" class="grid gap-1 text-sm">
        <a :href="source.url" target="_blank" rel="noopener" :class="[linkClass, 'justify-self-start font-semibold']">{{ source.name }}</a>
        <p>{{ source.use }}</p>
        <p class="text-muted-foreground">
          Licence: <a :href="source.licenceUrl" target="_blank" rel="noopener" :class="linkClass">{{ source.licence }}</a>
        </p>
      </li>
    </ul>
  </div>
</template>
