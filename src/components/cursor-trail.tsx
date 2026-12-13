import { useEffect, useRef } from "react"

type Pt = { x: number; y: number; t: number }

const LIFE = 650 // ms a point stays on screen
const stops: [number, number, number][] = [
  [18, 18, 18], // ink at the cursor
  [138, 138, 136], // grey in the middle
  [250, 250, 248], // white at the tail
]

function colorAt(f: number) {
  const seg = f < 0.5 ? 0 : 1
  const k = f < 0.5 ? f / 0.5 : (f - 0.5) / 0.5
  const a = stops[seg]
  const b = stops[seg + 1]
  return a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")
}

/**
 * A scribbly line that follows the pointer: tapered, slightly wobbly like a pen stroke,
 * fading from ink at the cursor through grey to white at the tail. Fine pointers only.
 */
export function CursorTrail() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)")
    if (!mq.matches) return
    const el = canvas.current!
    const ctx = el.getContext("2d")!
    const pts: Pt[] = []
    let raf = 0
    let dpr = 1

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = window.innerWidth * dpr
      el.height = window.innerHeight * dpr
    }
    size()

    const draw = () => {
      const now = performance.now()
      while (pts.length && now - pts[0].t > LIFE) pts.shift()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      if (pts.length < 3) {
        raf = pts.length ? requestAnimationFrame(draw) : 0
        return
      }

      // Wobble each point along the line's normal, more towards the tail, for a hand-drawn feel.
      const w = pts.map((p, i) => {
        const prev = pts[Math.max(0, i - 1)]
        const next = pts[Math.min(pts.length - 1, i + 1)]
        const dx = next.x - prev.x
        const dy = next.y - prev.y
        const len = Math.hypot(dx, dy) || 1
        const age = (now - p.t) / LIFE
        const amp = 1.2 + age * 3.5
        const off = Math.sin(p.t * 0.018 + i * 0.7) * amp
        return { x: p.x - (dy / len) * off, y: p.y + (dx / len) * off, f: age }
      })

      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      for (let i = 1; i < w.length - 1; i++) {
        const a = w[i - 1]
        const b = w[i]
        const c = w[i + 1]
        const f = Math.min(1, b.f)
        ctx.beginPath()
        ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2)
        ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2)
        ctx.strokeStyle = `rgba(${colorAt(f)},${(1 - f * f) * 0.95})`
        ctx.lineWidth = 3.4 * (1 - f) + 0.6
        ctx.stroke()
      }
      raf = requestAnimationFrame(draw)
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const last = pts[pts.length - 1]
      if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 3) return
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() })
      if (pts.length > 80) pts.shift()
      if (!raf) raf = requestAnimationFrame(draw)
    }

    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("resize", size)
    return () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("resize", size)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[99] size-full" />
}
