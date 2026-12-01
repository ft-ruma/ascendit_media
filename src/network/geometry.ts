// Pure 3D geometry for the project network. Deterministic (seeded), so the same
// projects always land in the same places and adding a project never moves the
// existing ones: project i always takes slot i.
//
// Globe coordinates: centred on the origin, y runs up (-) to down (+) like the screen,
// so the poles sit on the y axis and the globe spins around it. Radius R.
// (Exports keep their historical "brain" names so callers and the CMS stay unchanged.)

export type P3 = { x: number; y: number; z: number }
/** b: brightness 0..1 (crests of the folds are brighter); surface: on the cortex; n: outward normal. */
export type Neuron = P3 & { b: number; surface: boolean; n?: P3 }
export type Layout = { points: Neuron[]; edges: [number, number][]; projectSlots: number[]; gap: number }

/** Small deterministic PRNG (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Ell = { c: P3; r: P3 }
export const R = 0.52
/** One sphere: the planet. */
const LOBES: Ell[] = [{ c: { x: 0, y: 0, z: 0 }, r: { x: R, y: R, z: R } }]

const inEll = (p: P3, e: Ell) => ((p.x - e.c.x) / e.r.x) ** 2 + ((p.y - e.c.y) / e.r.y) ** 2 + ((p.z - e.c.z) / e.r.z) ** 2 <= 1
const inLobes = (p: P3) => LOBES.some((e) => inEll(p, e))
const inFissure = (_p: P3) => false

export const inBrain = (p: P3) => inLobes(p) && !inFissure(p)
export const inGlobe = inBrain

/** A point on the globe from latitude / longitude in degrees. */
export const latLon = (lat: number, lon: number, r = R): P3 => {
  const la = (lat * Math.PI) / 180
  const lo = (lon * Math.PI) / 180
  return { x: Math.cos(la) * Math.cos(lo) * r, y: -Math.sin(la) * r, z: Math.cos(la) * Math.sin(lo) * r }
}

/** Where growth starts (oldest project): home, Sri Lanka, just under the surface. */
export const CORE: P3 = latLon(7.9, 80.7, R * 0.92)

/**
 * Surface pattern: 1 on a latitude / longitude grid line (every 20 degrees), with soft
 * continent-like patches between them; 0 in the empty ocean, which stays dark.
 */
function gyri(p: P3) {
  const len = Math.hypot(p.x, p.y, p.z) || 1
  const lat = Math.asin(-p.y / len)
  const lon = Math.atan2(p.z, p.x)
  const step = Math.PI / 9
  const dLat = Math.abs(((lat + step / 2) % step + step) % step - step / 2)
  const dLon = Math.abs(((lon + step / 2) % step + step) % step - step / 2) * Math.cos(lat)
  const line = Math.max(Math.exp(-((dLat / 0.03) ** 2)), Math.exp(-((dLon / 0.03) ** 2)))
  const equator = Math.exp(-((lat / 0.025) ** 2))
  const n = Math.sin(3.1 * lon + 2 * Math.sin(2.3 * lat)) * Math.cos(2.4 * lat - 1.3 * Math.sin(1.7 * lon)) + 0.45 * Math.sin(6.3 * lon + 4.1 * lat)
  const land = n > 0.42 ? 0.55 + 0.25 * Math.min(1, (n - 0.42) * 3) : 0
  return Math.max(line, equator, land)
}

const ellArea = ({ r }: Ell) => {
  const k = 1.6075
  return 4 * Math.PI * (((r.x * r.y) ** k + (r.x * r.z) ** k + (r.y * r.z) ** k) / 3) ** (1 / k)
}

/** The outer surface of the brain (the cortex), with folds, about n points. */
function cortex(n: number, r: () => number): Neuron[] {
  const areas = LOBES.map(ellArea)
  const total = areas.reduce((a, b) => a + b, 0)
  const out: Neuron[] = []
  LOBES.forEach((e, li) => {
    const m = Math.round(((n * areas[li]) / total) * 2.3) // oversampled: overlapping parts are hidden
    for (let k = 0; k < m; k++) {
      // Fibonacci sphere with a little jitter, so it looks organic rather than gridded
      const y = 1 - ((k + 0.5) / m) * 2 + (r() - 0.5) * (1 / m)
      const rad = Math.sqrt(Math.max(0, 1 - y * y))
      const th = k * 2.399963 + (r() - 0.5) * 0.25
      const d = { x: Math.cos(th) * rad, y, z: Math.sin(th) * rad }
      const at = (f: number): P3 => ({ x: e.c.x + d.x * e.r.x * f, y: e.c.y + d.y * e.r.y * f, z: e.c.z + d.z * e.r.z * f })
      if (inLobes(at(1.04))) continue // covered by another lobe: not on the outside
      const g = gyri(at(1))
      if (g < 0.16) continue // the deepest grooves stay dark, so the folds read as lines
      const p = at(0.99 - 0.02 * (1 - g)) // lines sit on the surface, patches just under it
      if (inFissure(p)) continue
      const nx = d.x / e.r.x
      const ny = d.y / e.r.y
      const nz = d.z / e.r.z
      const nl = Math.hypot(nx, ny, nz)
      out.push({ ...p, b: 0.25 + 0.75 * g, surface: true, n: { x: nx / nl, y: ny / nl, z: nz / nl } })
    }
  })
  if (out.length <= n) return out
  const step = out.length / n // thin evenly to n
  return Array.from({ length: n }, (_, i) => out[Math.floor(i * step)])
}

/** Fine particles over the whole cortex: they draw the folds and the silhouette. */
export const cortexDust = (n: number, seed = 11) => cortex(n, rng(seed))

/** Points the brain needs so every project up to the universe threshold gets a spaced node. */
export const brainPointsFor = (universeAt: number) => Math.min(1800, Math.max(900, Math.ceil(universeAt * 7)))

/**
 * The brain for a given universe threshold: cortex + inner neurons, linked as a mesh,
 * and a slot for each node, growing outward from the core. `nodes` is the node count, or
 * each node's group (its main project), so parts of one project sit next to each other.
 */
export function brainLayout(universeAt: number, nodes: number | number[], seed = 7): Layout {
  const groups = typeof nodes === 'number' ? Array.from({ length: nodes }, (_, i) => i) : nodes
  const r = rng(seed)
  const count = brainPointsFor(universeAt)
  const points: Neuron[] = cortex(Math.round(count * 0.74), r)
  const surface = points.length

  // Inner neurons: dart throwing so they spread evenly through the volume.
  let minD = 0.07
  let tries = 0
  while (points.length < count) {
    const p = { x: (r() * 2 - 1) * R, y: (r() * 2 - 1) * R, z: (r() * 2 - 1) * R }
    if (++tries > 4000) {
      minD *= 0.92
      tries = 0
    }
    if (!inBrain(p)) continue
    if (points.some((q, i) => i >= surface && (q.x - p.x) ** 2 + (q.y - p.y) ** 2 + (q.z - p.z) ** 2 < minD * minD)) continue
    points.push({ ...p, b: 0.2 + r() * 0.4, surface: false })
  }

  // Mesh: the cortex links along its surface; inner neurons link to anything near.
  const d2 = (a: P3, b: P3) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2
  const seen = new Set<number>()
  const edges: [number, number][] = []
  // k nearest by insertion into a tiny sorted buffer: no per-point array + full sort (that cost
  // ~0.7s on a throttled phone). Strict < keeps the earlier index on ties, like the old stable sort,
  // so the mesh is identical.
  const nearJ = new Int32Array(4)
  const nearD = new Float64Array(4)
  points.forEach((p, i) => {
    const k = p.surface ? 3 : 4
    let found = 0
    for (let j = 0; j < points.length; j++) {
      if (j === i || (p.surface && !points[j].surface)) continue
      const d = d2(p, points[j])
      if (found === k && d >= nearD[k - 1]) continue
      let at = found < k ? found++ : k - 1
      while (at > 0 && d < nearD[at - 1]) {
        nearD[at] = nearD[at - 1]
        nearJ[at] = nearJ[at - 1]
        at--
      }
      nearD[at] = d
      nearJ[at] = j
    }
    for (let m = 0; m < found; m++) {
      const j = nearJ[m]
      const [a, b] = i < j ? [i, j] : [j, i]
      if (seen.has(a * 4096 + b)) continue
      seen.add(a * 4096 + b)
      edges.push([a, b])
    }
  })

  // Growth: slots go outward from the core, oldest first, with a minimum gap so neighbouring
  // projects stay distinct and easy to tap. The gap is the largest that still fits the
  // threshold's worth of projects; it depends only on the threshold, so adding a project
  // never moves the earlier ones.
  const byDistance = points.map((p, i) => ({ i, d: d2(p, CORE) })).sort((a, b) => a.d - b.d).map((o) => o.i)
  const spacedWith = (gap: number, stopAt = Infinity) => {
    const out: number[] = []
    for (const i of byDistance) {
      if (out.every((j) => d2(points[i], points[j]) >= gap * gap)) out.push(i)
      if (out.length >= stopAt) break
    }
    return out
  }
  let lo = 0.01
  let hi = 0.6
  for (let k = 0; k < 18; k++) {
    const mid = (lo + hi) / 2
    if (spacedWith(mid, universeAt).length >= universeAt) lo = mid
    else hi = mid
  }
  const spaced = spacedWith(lo)
  const taken = new Set(spaced)
  const order = [...spaced, ...byDistance.filter((i) => !taken.has(i))]

  // Assign in node order (appending a node never changes earlier ones). A project's first node takes
  // the next slot outward; its other parts take the free spaced slots nearest to it.
  const used = new Set<number>()
  const anchorOf = new Map<number, number>()
  const projectSlots: number[] = []
  let cursor = 0
  for (const g of groups) {
    let pick = -1
    const anchor = anchorOf.get(g)
    if (anchor != null) {
      let best = Infinity
      for (const i of spaced) {
        if (used.has(i)) continue
        const d = d2(points[i], points[anchor])
        if (d < best) {
          best = d
          pick = i
        }
      }
    }
    if (pick < 0) {
      while (cursor < order.length && used.has(order[cursor])) cursor++
      if (cursor >= order.length) break
      pick = order[cursor]
    }
    used.add(pick)
    projectSlots.push(pick)
    if (anchor == null) anchorOf.set(g, pick)
  }
  return { points, edges, projectSlots, gap: lo }
}

/**
 * A spiral galaxy in the xz plane (radius about 0.5). Star i's position depends only
 * on i, so the universe also grows outward without moving older stars.
 */
export function galaxyStar(i: number, arms = 3): P3 & { arm: number } {
  const r = rng(1000 + i)
  const arm = i % arms
  const t = 0.06 + Math.min(1, Math.sqrt(i / 400)) * 0.88 // older stars near the core
  const radius = t * 0.46 + (r() - 0.5) * 0.035
  const angle = (arm / arms) * Math.PI * 2 + t * Math.PI * 2.6 + (r() - 0.5) * 0.35
  return { x: Math.cos(angle) * radius, y: (r() - 0.5) * 0.03, z: Math.sin(angle) * radius, arm }
}

/** A project's other parts orbit its star like moons: a small, fixed offset per part. */
export function galaxyMoon(star: P3, j: number): P3 {
  const a = j * 2.39996 + 0.6
  const r = 0.024 + 0.006 * j
  return { x: star.x + Math.cos(a) * r, y: star.y + (j % 2 ? 0.006 : -0.006), z: star.z + Math.sin(a) * r }
}

/** Galaxy dust: a bright bulge, spiral arms, and distant field stars around it. */
export function galaxyDust(count: number, seed = 99, arms = 3): (P3 & { a: number; warm: boolean })[] {
  const r = rng(seed)
  return Array.from({ length: count }, () => {
    const kind = r()
    if (kind < 0.22) {
      // field stars on a far shell, so they drift with parallax as the galaxy turns
      const u = r() * 2 - 1
      const th = r() * Math.PI * 2
      const s = Math.sqrt(1 - u * u)
      const R = 1.3 + r() * 0.8
      return { x: Math.cos(th) * s * R, y: u * R, z: Math.sin(th) * s * R, a: 0.15 + r() * 0.35, warm: false }
    }
    if (kind < 0.42) {
      // bulge
      const R = Math.pow(r(), 2) * 0.12
      const th = r() * Math.PI * 2
      const ph = Math.acos(r() * 2 - 1)
      return { x: Math.sin(ph) * Math.cos(th) * R, y: Math.cos(ph) * R * 0.6, z: Math.sin(ph) * Math.sin(th) * R, a: 0.3 + r() * 0.5, warm: true }
    }
    const t = Math.pow(r(), 0.7)
    const radius = t * 0.47 + (r() - 0.5) * 0.06
    const angle = (Math.floor(r() * arms) / arms) * Math.PI * 2 + t * Math.PI * 2.6 + (r() - 0.5) * 0.6
    return { x: Math.cos(angle) * radius, y: (r() - 0.5) * 0.04 * (1 - t), z: Math.sin(angle) * radius, a: 0.2 + r() * 0.55, warm: t < 0.25 }
  })
}
