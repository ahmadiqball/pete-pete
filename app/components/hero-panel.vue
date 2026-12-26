<script setup lang="ts">
// Night-camp "hero" panel (Settle-up "your standing").
</script>

<template>
  <div
    class="relative overflow-hidden rounded-card-lg text-surface-card shadow-hero"
    style="background: var(--pp-hero); border: 1px solid #0e2722"
  >
    <svg class="absolute right-0 top-0 h-full w-[300px]" viewBox="0 0 300 160" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <g fill="#E8F0EC" opacity=".6">
        <circle cx="150" cy="10" r="1" /><circle cx="196" cy="62" r="1" /><circle cx="236" cy="80" r="1.3" /><circle cx="284" cy="66" r="1" />
      </g>
    </svg>
    <forest-overlay :opacity="0.55" color="#0A1D1D" />
    <svg class="pointer-events-none absolute bottom-0 right-2 h-[46px]" viewBox="0 0 190 100" aria-hidden="true">
      <ellipse cx="86" cy="92" rx="86" ry="30" fill="#F0803C" opacity=".16" />
      <path d="M8 96L58 24l46 72z" fill="#F7B06E" />
      <path d="M58 24l74 9 44 63h-72z" fill="#7C3C24" />
      <path d="M58 24L45 96h26z" fill="#4A2318" />
    </svg>
    <div class="relative p-5">
      <slot />
    </div>
  </div>
</template>
