// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@unocss/nuxt',
    '@nuxt/fonts',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    '@vee-validate/nuxt',
  ],

  css: ['~/assets/css/tokens.css'],

  // Darker Grotesque (big titles) + Hanken Grotesk (everything else). @nuxt/fonts self-hosts
  // these from Google and generates @font-face automatically.
  fonts: {
    families: [
      { name: 'Darker Grotesque', provider: 'google', weights: [700] },
      { name: 'Hanken Grotesk', provider: 'google', weights: [400, 500, 600, 700] },
    ],
  },

  veeValidate: {
    // auto-import <Form>, <Field> components and the composables
    autoImports: true,
    componentNames: { Form: 'VeeForm', Field: 'VeeField' },
  },

  // Server-only secrets. The frontend never reads these - only Nitro routes do
  // (via useRuntimeConfig().supabaseUrl / supabaseServiceKey). Overridden in
  // production by NUXT_SUPABASE_URL / NUXT_SUPABASE_SERVICE_KEY env vars.
  runtimeConfig: {
    supabaseUrl: '',
    supabaseServiceKey: '',
    // Google AI Studio (Gemini) key for receipt scanning. NUXT_GOOGLE_AI_API wins
    // in production. Only server routes read it - it never reaches the browser.
    googleAiApi: '',
    // Vision model used by /api/scan. Flash-Lite is free, fast and plenty for
    // reading a receipt. Override with NUXT_GEMINI_MODEL if the alias changes.
    geminiModel: 'gemini-flash-lite-latest',
    // nothing under `public` - no secrets reach the client
    public: {},
  },

  nitro: {
    preset: 'vercel',
    vercel: {
      config: {
        // Keep the Supabase free-tier project awake: Vercel Cron GETs /api/health
        // (which does a tiny Supabase read) every 3rd day at ~06:00 UTC. That is
        // well under Supabase's ~7-day inactivity pause and under Vercel Hobby's
        // once-per-day cron cap. This merges into .vercel/output/config.json.
        crons: [{ path: '/api/health', schedule: '0 6 */3 * *' }],
      },
    },
  },
})
