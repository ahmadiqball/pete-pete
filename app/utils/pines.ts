/**
 * Procedural conifers, shared by the treeline motif (forest-overlay.vue) and the
 * landing artwork generator (scripts/gen-scenes.ts). Seeded, so the server and
 * the browser always draw exactly the same trees.
 */
export type Rand = () => number
type Point = [number, number]

export function makeRand(seed: number): Rand {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** Closed path on a 0.1 grid, written with relative steps to keep it small. */
export function toPath(points: Point[]): string {
  let [px, py] = points[0]!.map((n) => Math.round(n * 10)) as Point
  let d = `M${px / 10} ${py / 10}l`
  points.slice(1).forEach(([x, y], i) => {
    const qx = Math.round(x * 10)
    const qy = Math.round(y * 10)
    d += `${i ? ' ' : ''}${(qx - px) / 10} ${(qy - py) / 10}`
    px = qx
    py = qy
  })
  return `${d}z`
}

/** One tree: its full outline, and the right half that catches the light. */
export function pine(rand: Rand, x: number, base: number, h: number, step = 15) {
  const width = h * (0.16 + rand() * 0.05)
  const tiers = Math.max(8, Math.round(h / step))
  const left: Point[] = []
  const right: Point[] = []
  for (let i = 1; i <= tiers; i++) {
    const t = i / tiers
    const y = base - h + h * 0.96 * t
    const reach = width * t ** 0.85
    for (const [side, dir] of [[left, -1], [right, 1]] as const) {
      const tip = reach * (0.7 + rand() * 0.42)
      side.push([x + dir * tip, y + h * 0.02 + h * 0.012 * rand()], [x + dir * tip * 0.45, y - h * 0.004])
    }
  }
  const top: Point = [x, base - h]
  return {
    outline: toPath([top, ...right, [x, base + 4], ...left.reverse()]),
    lit: toPath([top, ...right, [x, base]]),
  }
}
