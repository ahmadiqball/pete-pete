/**
 * Draws the landing page artwork into public/scenes/*.svg.
 * Run after changing it: node scripts/gen-scenes.ts (Node 24+)
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { makeRand, pine } from '../app/utils/pines.ts'

const f = (n: number) => Math.round(n * 10) / 10
const out = new URL('../public/scenes/', import.meta.url)
mkdirSync(out, { recursive: true })

let rand = makeRand(1)

function save(name: string, w: number, h: number, body: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`
  writeFileSync(new URL(`${name}.svg`, out), svg)
  console.log(name, `${Math.round(svg.length / 1024)} KB`)
}

const fade = (id: string, c: string) =>
  `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient>`

/** A row of trees standing on its own gently rolling ground. */
function stand(W: number, H: number, o: { base: number; h: number; gap: number; c: string; lit?: string; amp: number; ph: number }) {
  const ground = (x: number) => o.base + o.amp * Math.sin((x / W) * 5 + o.ph)
  let outline = ''
  let lit = ''
  for (let x = -30; x < W + 40; x += o.gap * (0.5 + rand())) {
    const tree = pine(rand, x, ground(x) + 6, o.h * (0.5 + rand() * 0.65))
    outline += tree.outline
    lit += tree.lit
  }
  let g = `M0 ${f(ground(0) - o.h * 0.12)}`
  for (let x = 40; x <= W + 40; x += 40) g += `L${x} ${f(ground(x) - o.h * 0.12)}`
  return `<path fill="${o.c}" d="${outline}"/>${o.lit ? `<path fill="${o.lit}" d="${lit}"/>` : ''}<path fill="${o.c}" d="${g}V${H + 60}H0z"/>`
}

/** Cone volcano with a crater lip and gullies down its shaded side. */
function volcano(cx: number, top: number, w: number, base: number, c: string, shade: string) {
  const s = w / 2
  const l = w * 0.055
  const mid = top + (base - top) * 0.52
  let g = ''
  for (let i = 0; i < 7; i++) {
    const x0 = cx - l * 0.7 + i * l * 0.09
    const x1 = cx - s * (0.98 - (0.1 + i * 0.13) * 0.98)
    const y0 = top + w * 0.012 + i * 3
    g += `M${f(x0)} ${f(y0)}Q${f((x0 + x1) / 2 + s * 0.13)} ${f(mid)} ${f(x1)} ${f(base)}L${f(x1 + s * 0.055)} ${f(base)}Q${f((x0 + x1) / 2 + s * 0.16)} ${f(mid)} ${f(x0)} ${f(y0)}z`
  }
  const lip = `L${f(cx - l * 0.35)} ${f(top + w * 0.012)}L${f(cx + l * 0.4)} ${f(top + w * 0.004)}L${f(cx + l)} ${f(top + w * 0.01)}`
  return `<path fill="${c}" d="M${f(cx - s)} ${f(base)}Q${f(cx - s * 0.36)} ${f(mid)} ${f(cx - l)} ${f(top)}${lip}Q${f(cx + s * 0.36)} ${f(mid)} ${f(cx + s)} ${f(base)}z"/><path fill="${shade}" d="${g}"/>`
}

function dawn(name: string, W: number, H: number, phone: boolean) {
  rand = makeRand(11)
  const z = phone ? 0.6 : 1
  const sx = W * (phone ? 0.74 : 0.72)
  const sy = H * (phone ? 0.62 : 0.56)
  const mist = (y: number, h: number, o: number) =>
    `<rect y="${f(H * y)}" width="${W}" height="${f(H * h)}" fill="url(#m)" opacity="${o}"/>`
  const birds = (phone ? [[0.56, 0.545, 0.9], [0.59, 0.52, 0.7], [0.615, 0.555, 0.6]] : [[0.56, 0.545, 1], [0.59, 0.52, 0.8], [0.615, 0.555, 0.7]])
    .map(([x, y, k]) => `<path transform="translate(${f(W * x!)} ${f(H * y!)}) scale(${k})" d="M-13-5Q-5-8 0 0 5-8 13-5"/>`)
    .join('')
  save(name, W, H,
    `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#dfe6e1"/><stop offset=".42" stop-color="#f6e3cd"/><stop offset=".68" stop-color="#f7bd8c"/><stop offset="1" stop-color="#e9a274"/></linearGradient><radialGradient id="g"><stop stop-color="#fff3dc"/><stop offset=".3" stop-color="#ffe0b4" stop-opacity=".75"/><stop offset="1" stop-color="#ffd09a" stop-opacity="0"/></radialGradient>${fade('m', '#f7dcc0')}</defs>`
    + `<path fill="url(#s)" d="M0 0h${W}v${H}H0z"/><circle cx="${f(sx)}" cy="${f(sy)}" r="${phone ? 230 : 460}" fill="url(#g)"/><circle cx="${f(sx)}" cy="${f(sy)}" r="${phone ? 34 : 50}" fill="#fff8ea"/>`
    + volcano(W * (phone ? 0.95 : 0.93), H * (phone ? 0.6 : 0.545), W * (phone ? 1.1 : 0.62), H * 0.86, '#d8a78c', '#cc9a82')
    + volcano(W * (phone ? 0.3 : 0.4), H * (phone ? 0.555 : 0.47), W * (phone ? 1.5 : 0.86), H * 0.86, '#b58d80', '#a37c74')
    + mist(0.6, 0.2, 0.85)
    + stand(W, H, { base: H * 0.755, h: 120 * z, gap: 15, c: '#a58f83', amp: 16, ph: 0 }) + mist(0.69, 0.12, 0.7)
    + stand(W, H, { base: H * 0.82, h: 180 * z, gap: 22, c: '#6f7a70', lit: '#87877a', amp: 18, ph: 1.7 }) + mist(0.76, 0.12, 0.42)
    + stand(W, H, { base: H * 0.9, h: 260 * z, gap: 38, c: '#3a5a50', lit: '#577064', amp: 16, ph: 3.4 }) + mist(0.86, 0.1, 0.16)
    + stand(W, H, { base: H, h: 365 * z, gap: phone ? 48 : 90, c: '#12302a', lit: '#1f463c', amp: 12, ph: phone ? 2 : 0.9 })
    + `<g fill="none" stroke="#5f5a54" stroke-width="2" stroke-linecap="round">${birds}</g>`)
}

/** Dim trunks for the inside-the-forest section. */
function woods(name: string, W: number, H: number, far: number, near: number) {
  rand = makeRand(5)
  let s = `<defs><linearGradient id="b" x2="0" y2="1"><stop stop-color="#12302a"/><stop offset=".7" stop-color="#0d2422"/><stop offset="1" stop-color="#0a1d1d"/></linearGradient></defs><path fill="url(#b)" d="M0 0h${W}v${H}H0z"/>`
  for (const [c, count, w] of [['#16382f', far, 16], ['#0f2a26', near, 34]] as const) {
    for (let i = 0; i < count; i++) {
      const x = (W * (i + 0.2 + rand() * 0.7)) / count
      const q = w * (0.6 + rand() * 0.8)
      s += `<path fill="${c}" d="M${f(x)} 0h${f(q)}l${f(q * 0.3)} ${H}h${f(-q * 1.6)}z"/>`
      for (let j = 0; j < 6; j++) {
        const y = H * (0.04 + rand() * 0.9)
        const dir = rand() < 0.5 ? -1 : 1
        const len = q * (1.6 + rand() * 2.4)
        s += `<path fill="${c}" d="M${f(x + q / 2)} ${f(y)}l${f(dir * len)} ${f(-len * 0.32)}l${f(-dir * len)} ${f(len * 0.32 + q * 0.28)}z"/>`
      }
    }
  }
  save(name, W, H, s)
}

function camp(name: string, W: number, H: number, phone: boolean) {
  rand = makeRand(23)
  const z = phone ? 0.62 : 1
  const g = H - (phone ? 62 : 84)
  const fx = W / 2
  let stars = ''
  for (let i = 0; i < (phone ? 60 : 150); i++)
    stars += `<circle cx="${f(rand() * W)}" cy="${f(rand() * H * 0.62)}" r="${f(0.5 + rand() * 1.1)}" opacity="${f(0.25 + rand() * 0.6)}"/>`
  const tent = (x: number, k: number, dir: number) =>
    `<g transform="translate(${x} ${g + 10}) scale(${f(k * dir * 100) / 100} ${k})"><path d="M0 0L52-84 100 0z" fill="url(#t)"/><path d="M52-84L132-74 178 0H100z" fill="#7c3c24"/><path d="M52-84L38 0h27z" fill="#4a2318"/><path d="M52-84L38 0-20 6M132-74l66 80" fill="none" stroke="#5d6f69" stroke-width="1.2"/></g>`
  const embers = [[-8, -74, 1.6], [12, -92, 1.3], [2, -118, 1.1], [-14, -136, 0.9], [16, -150, 0.8]]
    .map(([x, y, r]) => `<circle cx="${fx + x!}" cy="${g + y!}" r="${r}"/>`)
    .join('')
  const framing = phone ? [[-0.06, 230], [1.06, 230]] : [[0.02, 390], [0.1, 270], [0.9, 300], [0.985, 420]]
  save(name, W, H,
    `<defs><linearGradient id="n" x2="0" y2="1"><stop stop-color="#0a1d1d"/><stop offset=".6" stop-color="#10302f"/><stop offset="1" stop-color="#1d4642"/></linearGradient><radialGradient id="g"><stop stop-color="#ff9a4d" stop-opacity=".75"/><stop offset=".45" stop-color="#f0803c" stop-opacity=".22"/><stop offset="1" stop-color="#f0803c" stop-opacity="0"/></radialGradient><linearGradient id="t" x2="0" y2="1"><stop stop-color="#e88a48"/><stop offset="1" stop-color="#ffcf8a"/></linearGradient>${fade('m', '#2a5650')}</defs>`
    + `<path fill="url(#n)" d="M0 0h${W}v${H}H0z"/><g fill="#e8f0ec">${stars}</g>`
    + stand(W, H, { base: g - 60 * z, h: 150 * z, gap: 20, c: '#1b4340', amp: 12, ph: 1 })
    + `<rect y="${f(g - 190 * z)}" width="${W}" height="${150 * z}" fill="url(#m)" opacity=".5"/>`
    + stand(W, H, { base: g - 22 * z, h: 215 * z, gap: 36, c: '#112f2d', amp: 8, ph: 2 })
    + `<ellipse cx="${fx}" cy="${g}" rx="${phone ? 210 : 430}" ry="${phone ? 130 : 215}" fill="url(#g)"/><path fill="#0a1c1b" d="M0 ${g + 4}Q${W * 0.25} ${g - 14} ${W * 0.5} ${g + 2}T${W} ${g - 4}V${H}H0z"/><ellipse cx="${fx}" cy="${g + 16}" rx="${phone ? 110 : 230}" ry="${phone ? 12 : 20}" fill="#f0803c" opacity=".28"/>`
    + tent(fx - (phone ? 58 : 150), phone ? 0.62 : 1.1, -1) + tent(fx + (phone ? 52 : 130), phone ? 0.55 : 0.95, 1)
    + `<g transform="translate(${fx} ${g + 18}) scale(${phone ? 0.7 : 1})"><path d="M-24 2L22-7l3 6-46 9zM24 2L-22-7l-3 6 46 9z" fill="#3a2117"/><path d="M-15-3Q-20-22-5-34-6-22 2-22 3-38-2-52 18-38 15-20 21-24 20-30 28-14 14-3z" fill="#f0803c"/><path d="M-7-3q-4-12 5-20 0 8 6 9 5 4 1 11z" fill="#ffe2a8"/></g><g fill="#ffb26b">${embers}</g>`
    + framing.map(([x, h]) => `<path fill="#071514" d="${pine(rand, W * x!, H + 20, h!).outline}"/>`).join(''))
}

dawn('dawn', 1440, 900, false)
dawn('dawn-phone', 430, 900, true)
woods('woods', 1440, 1200, 13, 7)
woods('woods-phone', 430, 1200, 5, 3)
camp('camp', 1440, 900, false)
camp('camp-phone', 430, 1040, true)
