<script setup lang="ts">
/** Author credit / copyright line. Single source of truth for the footnote so
 *  every page shows the same text, link and (dynamic) year. */
const year = new Date().getFullYear()

defineProps<{ onDark?: boolean }>()
</script>

<template>
  <p class="m-0 text-center"
    :class="onDark ? 'text-sm' : 'text-[11px] text-muted'">
    © {{ year }} · Made by
    <a
      href="https://ahmadiqball.com"
      target="_blank"
      rel="noopener"
      class="font-600 underline underline-offset-2"
      :class="onDark ? 'text-white' : 'text-forest decoration-line-medium hover:decoration-forest'"
    >Ahmad Iqbal</a>
  </p>
</template>
