<script setup lang="ts">
import { BADGE_KEYS } from '~~/shared/schemas'
import type { BadgeKey } from '~~/shared/types'

// Product landing page: one sample trip told from sunrise to the campfire. The
// app is link-based with no login, so there is no bill list here - existing
// bills are reached by their share link; this screen only starts a new one.
// Artwork: public/scenes, drawn by scripts/gen-scenes.ts.

// The sample adds up: fuel 400.000 split four ways, plus each person's dinner
// with its share of tax and service, minus what they paid.
const badge: Record<string, BadgeKey> = { Ana: 'ibex', Budi: 'owl', Citra: 'fox', Dewi: 'bear' }
const people = Object.keys(badge)

const standings = [
  { name: 'Budi', verb: 'gets back', amount: 300000 },
  { name: 'Ana', verb: 'gets back', amount: 9973 },
  { name: 'Citra', verb: 'pays', amount: 144935 },
  { name: 'Dewi', verb: 'pays', amount: 165038 },
]
const dinner = [
  { item: 'RedVelvet Slice', price: 38000, who: 'Citra' },
  { item: 'Chicken Baked Rice', price: 55000, who: 'Dewi' },
  { item: 'Fish n Chips', price: 65000, who: 'Ana' },
  { item: 'Mushroom Soup', price: 35000, who: 'Ana' },
]
const transfers = [
  { from: 'Citra', to: 'Budi', amount: 144935 },
  { from: 'Dewi', to: 'Budi', amount: 155065 },
  { from: 'Dewi', to: 'Ana', amount: 9973 },
]
</script>

<template>
  <div class="landing">
    <header class="hero">
      <div class="wrap">
        <nav class="flex h-20 items-center justify-between font-600">
          <span class="flex items-center gap-2.5 text-xl font-700 tracking-tight">
            <pp-logo :size="32" /> PetePete
          </span>
          <NuxtLink to="/how-to" class="py-3 text-ink no-underline">How it works</NuxtLink>
        </nav>
        <h1>Leave the trip even</h1>
        <div class="intro">
          <p>
            Record what everyone paid, claim what you had, and see exactly who pays whom. One shared
            link, no accounts.
          </p>
          <NuxtLink to="/bill/new" class="cta">Start a trip</NuxtLink>
        </div>
      </div>
      <div class="strip">
        <div class="wrap">
          <div class="strip-in">
            <div v-for="s in standings" :key="s.name" class="standing">
              <avatar-badge :badge-key="badge[s.name]!" :size="44" class="flex-none" />
              <div class="min-w-0">
                <small>{{ s.name }} {{ s.verb }}</small>
                <money-text :value="s.amount" class="whitespace-nowrap font-700" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <main>
      <section class="woods">
        <div class="wrap">
          <svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M50 0C50 12 53 18 51 27S45 45 49 54 54 74 50 100"
              fill="none"
              stroke="#F0803C"
              stroke-width="3"
              stroke-dasharray="3 11"
              stroke-linecap="round"
              vector-effect="non-scaling-stroke"
            />
          </svg>

          <div class="stop">
            <div>
              <p class="time">06.10, on the road</p>
              <h2>Write it down while it's fresh</h2>
              <p class="say">
                Budi fills the tank and pays the toll. One entry, split four ways, and nobody has to
                bring it up again.
              </p>
            </div>
            <div class="sheet">
              <div class="line">
                <avatar-badge :badge-key="badge.Budi!" :size="44" />
                <div><b>Fuel and toll</b><small>Budi paid</small></div>
                <money-text :value="400000" class="amount" />
              </div>
              <div class="split">
                <div v-for="p in people" :key="p">
                  {{ p }}<br><money-text :value="100000" :prefix="false" />
                </div>
              </div>
            </div>
          </div>

          <div class="stop alt">
            <div>
              <p class="time">19.40, at the table</p>
              <h2>Scan dinner, then claim your plate</h2>
              <p class="say">
                Take a photo of the receipt and the items, tax and service fill themselves in.
                Everyone opens the link and taps what they had.
              </p>
            </div>
            <div class="sheet">
              <div class="line">
                <avatar-badge :badge-key="badge.Ana!" :size="44" />
                <div><b>Dinner</b><small>Ana paid, 6 items</small></div>
                <money-text :value="281435" class="amount" />
              </div>
              <div v-for="d in dinner" :key="d.item" class="line">
                <div>{{ d.item }}<small><money-text :value="d.price" /></small></div>
                <span class="amount flex items-center gap-2 text-[15px]">
                  {{ d.who }} <avatar-badge :badge-key="badge[d.who]!" :size="32" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="herd">
        <div class="wrap">
          <h2>Everyone gets an animal</h2>
          <p class="say">
            There are {{ BADGE_KEYS.length }}. Yours marks what you ordered, what you paid and what
            you owe.
          </p>
          <div class="mt-10 flex flex-wrap gap-3">
            <avatar-badge v-for="k in BADGE_KEYS" :key="k" :badge-key="k" :size="64" />
          </div>
        </div>
      </section>

      <section class="camp">
        <div class="wrap">
          <div class="stop">
            <div>
              <p class="time">21.15, at camp</p>
              <h2>Settled before the fire goes out</h2>
              <p class="say">
                PetePete works out a short list of transfers that clears everyone. Mark each one
                paid, and add late expenses whenever they turn up.
              </p>
              <NuxtLink to="/bill/new" class="cta fire">Start a trip</NuxtLink>
              <p class="say hint">Have a link? Open it to jump straight to that trip.</p>
            </div>
            <div class="sheet">
              <div v-for="t in transfers" :key="t.from + t.to" class="line">
                <avatar-badge :badge-key="badge[t.from]!" :size="44" />
                <div><b>{{ t.from }}</b><small>pays {{ t.to }}</small></div>
                <money-text :value="t.amount" class="amount" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer>
      <div class="wrap">
        <span>Names and amounts shown are samples.</span>
        <made-by on-dark />
      </div>
    </footer>
  </div>
</template>

<style scoped>
.landing {
  background: #0a1d1d;
  color: #fff;
  font-size: 17px;
  line-height: 1.55;
}
.wrap {
  position: relative;
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding-inline: 20px;
}
h1,
h2,
p {
  margin: 0;
}
h1,
h2,
.time {
  font-family: 'Darker Grotesque', system-ui, sans-serif;
  font-weight: 700;
  letter-spacing: -0.035em;
  text-wrap: balance;
}
h1 {
  margin-top: clamp(10px, 2vh, 24px);
  font-size: clamp(68px, 12.4vw, 178px);
  line-height: 0.76;
}
h2 {
  font-size: clamp(46px, 6vw, 82px);
  line-height: 0.86;
}
small {
  display: block;
  color: #5d6f68;
  font-size: 14px;
  line-height: 1.35;
}
.cta {
  display: inline-flex;
  align-items: center;
  min-height: 54px;
  padding: 0 28px;
  border-radius: 8px;
  background: #10221f;
  color: #fff;
  font-weight: 600;
  text-decoration: none;
  transition: background-color 0.15s;
}
.cta:hover {
  background: #235a4c;
}
.cta.fire {
  margin-top: 30px;
  background: #f0803c;
  color: #10221f;
}
.cta.fire:hover {
  background: #ff9a5c;
}
.landing a:focus-visible {
  outline: 3px solid #f0803c;
  outline-offset: 3px;
}

.hero {
  position: relative;
  height: max(100svh, 700px);
  background: #f3d9bf url('/scenes/dawn.svg') center bottom / cover no-repeat;
  color: #10221f;
}
.intro {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px 40px;
  margin-top: clamp(24px, 3.4vw, 46px);
}
.intro p {
  max-width: 27em;
  font-size: 19px;
  font-weight: 500;
  line-height: 1.45;
}
.strip {
  position: absolute;
  inset: auto 0 0;
  z-index: 2;
  transform: translateY(22%);
}
.strip-in {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 30px 60px -24px rgba(0, 0, 0, 0.65);
}
.standing {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px;
}
.standing + .standing {
  border-left: 1px solid #d9e2dd;
}

.woods {
  overflow: hidden;
  padding: clamp(110px, 10vw, 140px) 0 clamp(60px, 8vw, 110px);
  background-color: #0d2422;
  background-image: linear-gradient(transparent calc(100% - 220px), #0a1d1d), url('/scenes/woods.svg');
  background-position: center;
  background-size: cover;
}
.trail {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.stop {
  position: relative;
  display: grid;
  gap: 30px;
  padding-block: clamp(40px, 6vw, 80px);
}
.time {
  margin-bottom: 14px;
  color: #f0803c;
  font-size: clamp(30px, 3vw, 40px);
  line-height: 1;
  letter-spacing: -0.02em;
}
.say {
  max-width: 30em;
  margin-top: 20px;
  color: #bcd0c7;
  font-size: 18px;
}
.hint {
  font-size: 15px;
}
.sheet {
  justify-self: center;
  width: 100%;
  max-width: 450px;
  padding: 10px 20px 14px;
  border-radius: 14px;
  background: #fff;
  color: #10221f;
  box-shadow: 0 30px 60px -24px rgba(0, 0, 0, 0.75);
}
.line {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 62px;
}
.line + .line {
  border-top: 1px solid #d9e2dd;
}
.amount {
  margin-left: auto;
  font-weight: 600;
}
.split {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  overflow: hidden;
  margin: 4px 0 8px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
}
.split div {
  padding: 9px 4px;
  background: #e6ece8;
}

.herd {
  padding-block: 20px clamp(60px, 8vw, 110px);
}
.camp {
  padding: clamp(60px, 9vw, 120px) 0 clamp(300px, 34vw, 430px);
  background: #10302f url('/scenes/camp.svg') center bottom / cover no-repeat;
}
.camp .stop {
  padding-block: 0;
}
footer {
  padding: 22px 0;
  background: #050f10;
  color: #9fb5ac;
  font-size: 14px;
}
footer .wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 24px;
}

@media (min-width: 860px) {
  .stop {
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 120px;
  }
  .stop.alt > :first-child {
    order: 2;
  }
}
@media (max-width: 859px) {
  /* single column: the trail would run through the text */
  .trail {
    display: none;
  }
  .strip-in {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .standing {
    gap: 9px;
    padding: 12px 11px;
    font-size: 15px;
  }
  .standing:nth-child(3) {
    border-left: 0;
  }
  .standing:nth-child(n + 3) {
    border-top: 1px solid #d9e2dd;
  }
  .standing small {
    font-size: 13px;
  }
}
@media (max-width: 600px) {
  .hero {
    background-image: url('/scenes/dawn-phone.svg');
  }
  .woods {
    background-image:
      linear-gradient(transparent calc(100% - 160px), #0a1d1d), url('/scenes/woods-phone.svg');
  }
  .camp {
    background-image: url('/scenes/camp-phone.svg');
  }
}
</style>
