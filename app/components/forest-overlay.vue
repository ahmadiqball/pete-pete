<script lang="ts">
import { makeRand, pine } from '~/utils/pines'

// Two rows of pines along the bottom edge. Drawn once: it never changes.
const rand = makeRand(31)
const row = (gap: number, height: number) => {
  let d = ''
  for (let x = -10; x < 1450; x += gap * (0.5 + rand())) {
    d += pine(rand, x, 100, height * (0.5 + rand() * 0.6), 9).outline
  }
  return d
}
const far = row(26, 62)
const near = row(58, 88)
</script>

<script setup lang="ts">
/** Treeline motif behind headers, the dark standing panel and the share image. */
withDefaults(defineProps<{ opacity?: number; color?: string }>(), {
  opacity: 0.16,
  color: '#16443A',
})
</script>

<template>
  <svg
    class="pointer-events-none absolute inset-x-0 bottom-0 h-[84px] w-full"
    :style="{ opacity }"
    viewBox="0 0 1440 100"
    preserveAspectRatio="xMidYMax slice"
    :fill="color"
    aria-hidden="true"
  >
    <path :d="far" opacity=".5" />
    <path :d="near" />
  </svg>
</template>
