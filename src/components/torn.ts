// Builds a CSS clip-path polygon with ripped-paper edges.
// Deterministic (seeded) so the tear is the same on every render.

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** Points along one edge, `depth` is how far the tear bites in, as % of height. */
function edge(rand: () => number, depth: number, base: number, inward: 1 | -1, reverse = false) {
  const pts: string[] = []
  for (let x = 0; x <= 100; x += 1.25 + rand() * 1.5) {
    const y = base + inward * rand() * depth
    pts.push(`${Math.min(x, 100).toFixed(2)}% ${y.toFixed(2)}%`)
  }
  pts.push(`100% ${(base + inward * rand() * depth).toFixed(2)}%`)
  return reverse ? pts.reverse() : pts
}

export function tornClip({ top = true, bottom = true, depth = 5, seed = 7 } = {}) {
  const rand = seeded(seed)
  const t = top ? edge(rand, depth, 0, 1) : ["0% 0%", "100% 0%"]
  const b = bottom ? edge(rand, depth, 100, -1, true) : ["100% 100%", "0% 100%"]
  return `polygon(${[...t, ...b].join(", ")})`
}
