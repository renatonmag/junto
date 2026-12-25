<script setup lang="ts">
import { ImageIcon } from '@lucide/vue'
import { markdownExcerpt } from '~~/convex/markdown'

const props = defineProps<{
  podId: string
  title: string
  image: string | null
  // Markdown
  description: string
  participants: number
  maxParticipants: number
}>()

const online = usePodPresence(props.podId)
const excerpt = computed(() => markdownExcerpt(props.description))
</script>

<template>
  <aside aria-label="About this pod" class="overflow-hidden rounded-xl bg-card text-card-foreground shadow-xs ring-1 ring-foreground/10">
    <!-- The title below says what this is -->
    <img v-if="image" :src="image" alt="" class="aspect-video w-full object-cover">
    <div v-else class="flex aspect-video items-center justify-center bg-muted/50 text-muted-foreground">
      <ImageIcon class="size-8" />
    </div>
    <div class="grid gap-3 p-4">
      <h1 class="min-w-0 font-heading text-lg font-semibold wrap-break-word">
        {{ title }}
      </h1>
      <p v-if="excerpt" class="min-w-0 text-sm wrap-break-word text-muted-foreground">
        {{ excerpt }}
      </p>
      <dl class="mt-1 grid grid-cols-2 divide-x border-t pt-4 text-center">
        <div class="flex flex-col-reverse">
          <dt class="text-xs text-muted-foreground">
            Members
          </dt>
          <dd class="font-semibold tabular-nums">
            <PodParticipantList :pod-id="podId">
              <button type="button" title="See who is in this pod" class="rounded-sm px-1 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
                {{ participants }}/{{ maxParticipants }}
              </button>
            </PodParticipantList>
          </dd>
        </div>
        <div class="flex flex-col-reverse">
          <dt class="text-xs text-muted-foreground">
            Online
          </dt>
          <dd class="font-semibold tabular-nums">
            {{ online ?? '–' }}
          </dd>
        </div>
      </dl>
    </div>
  </aside>
</template>
