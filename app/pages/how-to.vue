<script setup lang="ts">
useHead({ title: 'How PetePete works' })

function back() {
  if (import.meta.client && window.history.length > 1) useRouter().back()
  else navigateTo('/')
}

// Icon classes below are constructed as `i-tabler-${icon}`; every name used here
// also appears literally elsewhere in the app, so UnoCSS already generates them.
const steps = [
  {
    icon: 'link',
    tone: 'text-forest',
    title: 'No login, the link is the key',
    body: 'Every trip lives at its own share link. Send it to your group and anyone with it can view and edit. Nothing to install, no accounts.',
  },
  {
    icon: 'users',
    tone: 'text-forest',
    title: 'Start a trip, add your souls',
    body: 'Create a bill and add everyone who came along. Each person gets a travel badge so you can tell them apart at a glance.',
  },
  {
    icon: 'user-question',
    tone: 'text-ochre',
    title: 'Pick who you are',
    body: 'Tap "Who are you?" on a trip to set your identity. It is remembered on your device and lets you claim your own items.',
  },
  {
    icon: 'receipt',
    tone: 'text-forest',
    title: 'Add expenses two ways',
    body: 'Single is one amount split equally or by exact shares. Bill itemises a receipt (tax, service, discount) and marks who ordered what.',
  },
  {
    icon: 'hand-finger',
    tone: 'text-ochre',
    title: 'Claim your items',
    body: 'On a bill, items no one assigned show as unclaimed and are held by whoever paid. Open the expense and tap "That is mine" to take your share.',
  },
  {
    icon: 'arrows-left-right',
    tone: 'text-forest',
    title: 'Settle up',
    body: 'The Settle tab has Balances, Transfers, and a per-person Breakdown. Transfers offers two modes: Efficient (fewest payments) and Direct (pay who you actually shared with).',
  },
  {
    icon: 'checks',
    tone: 'text-forest',
    title: 'Record payments',
    body: 'When someone pays, tap Mark paid on that transfer, or Record a payment for a partial or off-plan amount. The rest of the plan stays put; nothing reshuffles.',
  },
  {
    icon: 'share-2',
    tone: 'text-terracotta',
    title: 'Share the result',
    body: 'Send the settlement as an image straight to chat, or export a full PDF with every expense and who owes whom.',
  },
]
</script>

<template>
  <screen-header back eyebrow="Guide" title="How PetePete works" @back="back" />

  <main class="app-col flex-1 overflow-y-auto px-5 pb-16 pt-4">
    <p class="text-sm text-body">
      PetePete splits trip costs without accounts. Here is the whole flow in a minute.
    </p>

    <div class="mt-4 flex flex-col gap-2.5">
      <div v-for="(s, i) in steps" :key="i" class="card-parchment flex items-start gap-3 p-3.5">
        <span
          class="flex size-9 flex-none items-center justify-center rounded-control bg-surface-subtle"
          :class="s.tone"
        >
          <span :class="`i-tabler-${s.icon}`" class="text-lg" />
        </span>
        <div class="min-w-0">
          <h2 class="m-0 font-serif text-[15px] font-600 text-ink">{{ s.title }}</h2>
          <p class="mt-0.5 text-xs leading-relaxed text-body">{{ s.body }}</p>
        </div>
      </div>
    </div>

    <core-button to="/bill/new" block class="mt-6">
      <span class="i-tabler-plus" /> Create a bill
    </core-button>

    <made-by class="mt-8" />
  </main>
</template>
