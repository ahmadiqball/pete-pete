import {
  defineConfig,
  presetWind3,
  presetIcons,
  presetTypography,
} from 'unocss'

/**
 * PetePete design tokens: misty pine forest, white cards, firelight orange.
 * The palette/radii/shadows live here as the UnoCSS `theme`; recurring
 * component recipes live in `shortcuts`.
 */
export default defineConfig({
  presets: [
    presetWind3(),                       // Tailwind-syntax utilities
    presetTypography(),
    presetIcons({                        // pure-CSS Tabler icons: <span class="i-tabler-mountain" />
      scale: 1.1,
      extraProperties: { display: 'inline-block', 'vertical-align': 'middle' },
    }),
  ],
  theme: {
    colors: {
      // brand
      forest: {
        DEFAULT: '#16443A',
        deep: '#0A1D1D',
        700: '#12302A',
        600: '#235A4C',
        edge: '#0E2722',
      },
      // firelight orange, dark enough to read as small text on white
      ochre: { DEFAULT: '#B04E17', text: '#8A3D10' },
      terracotta: { DEFAULT: '#B3262E' },
      // text
      ink: '#10221F',
      body: '#42544E',
      muted: '#5D6F68',
      // surfaces
      surface: {
        card: '#FFFFFF',
        'card-warm': '#FFFFFF',
        'card-cool': '#F4F7F5',
        input: '#E6ECE8',
        header: '#DFE8E3',
        subtle: '#F1F5F2',
        'subtle-2': '#F7FAF8',
      },
      // borders / rules
      line: {
        light: '#D9E2DD',
        medium: '#B5C5BD',
        faint: '#E6ECE8',
      },
      // semantic status pairs (fill / border / text)
      pos: { fill: '#E0EEE7', border: '#B4D1C4', text: '#16443A' },
      warn: { fill: '#FDEBDD', border: '#F3C3A0', text: '#8A3D10' },
      neg: { fill: '#FBE9EA', border: '#EDBCBF', text: '#B3262E' },
      // dark "hero" panel accents
      hero: {
        gold: '#FFB27D',
        'gold-deep': '#F0803C',
        pos: '#9DDFB6',
        'pos-deep': '#5FB07E',
        muted: '#9DC2AE',
      },
    },
    fontFamily: {
      display: ['Darker Grotesque', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      sans: ['Hanken Grotesk', 'ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    borderRadius: {
      frame: '34px',
      card: '16px',
      'card-sm': '14px',
      'card-lg': '18px',
      control: '10px',
      chip: '8px',
      'chip-sm': '6px',
      pill: '20px',
      sheet: '22px',
    },
    boxShadow: {
      card: '0 6px 18px -10px rgba(10,29,29,.28), 0 1px 2px rgba(10,29,29,.05)',
      raised: '0 3px 9px -5px rgba(10,29,29,.2)',
      hero: '0 16px 30px -16px rgba(10,29,29,.7)',
    },
  },
  rules: [
    // tabular-figure alignment for every numeric value (handoff requirement)
    ['tnum', { 'font-feature-settings': "'tnum'", 'font-variant-numeric': 'tabular-nums' }],
  ],
  shortcuts: {
    // centered content column - width-limited on desktop but transparent, so it
    // sits seamlessly on the one continuous app background (no boxed gutters).
    // Headers/footers span full width; only their inner content uses this.
    'app-col': 'mx-auto w-full max-w-[620px]',
    // typographic
    eyebrow:
      'text-xs font-600 text-muted font-sans',
    // surfaces
    'card-parchment':
      'bg-surface-card border border-line-light rounded-card shadow-card',
    // buttons
    'btn-base':
      'inline-flex items-center justify-center gap-1.5 rounded-control font-sans font-600 text-sm px-4 py-2.5 transition-colors disabled:opacity-60 cursor-pointer border-solid',
    'btn-forest': 'btn-base bg-forest text-surface-card hover:bg-forest-700 border-none',
    'btn-ochre': 'btn-base bg-ochre text-white hover:bg-ochre-text',
    'btn-ghost':
      'btn-base bg-transparent border border-line-medium text-ink hover:bg-surface-subtle',
    'btn-danger': 'btn-base bg-neg-fill border border-neg-border text-terracotta',
    'btn-remove':
      'btn-base bg-transparent border border-transparent px-2 py-1.5 text-terracotta hover:bg-neg-fill hover:border-neg-border',
    // status chips
    'chip-base':
      'inline-flex items-center gap-1 rounded-chip-sm px-2 py-1 text-[11px] font-600 font-sans',
    'chip-pos': 'chip-base bg-pos-fill border border-pos-border text-pos-text',
    'chip-warn': 'chip-base bg-warn-fill border border-warn-border text-warn-text',
    'chip-neg': 'chip-base bg-neg-fill border border-neg-border text-neg-text',

    // form fields - replaces all native browser chrome. Each variant fully
    // specifies its own border/background so combining classes never leaves
    // two shortcuts fighting over the same property.
    'field-shared':
      'rounded-control text-ink placeholder-muted font-sans transition-colors focus:outline-none disabled:opacity-60',
    field:
      'field-shared w-full border-2 border-solid border-line-light bg-surface-input px-3 py-2.5 focus:border-forest focus:ring-2 focus:ring-forest/15',
    'field-compact':
      'field-shared w-full border border-solid border-line-light bg-surface-input px-2.5 py-1.5 text-sm focus:border-forest focus:ring-2 focus:ring-forest/15',
    'field-emphasis':
      'field-shared w-full border-2 border-forest border-solid bg-surface-input px-3 py-2.5 focus:ring-2 focus:ring-forest/20',
    'field-bare':
      'field-shared w-full border-0 bg-transparent p-0 focus:ring-0',
    // selects: CoreSelect's custom listbox trigger, paired with its chevron icon
    'select-field': 'field appearance-none pr-9 cursor-pointer',
    'select-bare':
      'field-shared w-full appearance-none border-0 bg-transparent p-0 pr-6 font-600 cursor-pointer focus:ring-0',
  },
  safelist: [
    // bill-scoped nav builds icon classes dynamically (i-tabler-${icon}), so
    // its icons must be safelisted or UnoCSS won't generate them.
    'i-tabler-home',
    'i-tabler-receipt',
    'i-tabler-users',
    'i-tabler-arrows-left-right',
    'i-tabler-help',
  ],
})
