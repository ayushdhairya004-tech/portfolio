import { motion, useAnimate } from "motion/react"
import { useCallback, useEffect, useRef } from "react"

import { site } from "@/data/site"
import { cn } from "@/lib/utils"

// Eye openings in the portrait, as % of the image (576 × 720).
const eyes = [
  { left: 26.6, top: 55.4, width: 15.2, height: 5.6 },
  { left: 58.6, top: 55.4, width: 18.2, height: 5.8 },
]

const ease = [0.45, 0, 0.55, 1] as const

/**
 * Blinking eyelids: any `[data-lid]` inside the returned scope closes and reopens now and then
 * (every 2.5 to 5.5 seconds, sometimes twice), and again whenever `blink()` is called.
 */
export function useBlink({ delay = 0, close = 0.11, open = 0.17 }: { delay?: number; close?: number; open?: number } = {}) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const busy = useRef(false)

  const blink = useCallback(
    async (double = false) => {
      if (busy.current || !scope.current) return
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
      busy.current = true
      const times = double ? 2 : 1
      for (let i = 0; i < times; i++) {
        await animate("[data-lid]", { scaleY: 1 }, { duration: close, ease })
        await animate("[data-lid]", { scaleY: 0 }, { duration: open, ease, delay: 0.05 })
      }
      busy.current = false
    },
    [animate, scope, close, open],
  )

  useEffect(() => {
    let timer: number
    const loop = (wait: number) => {
      timer = window.setTimeout(() => {
        void blink(Math.random() < 0.2)
        loop(2500 + Math.random() * 3000)
      }, wait)
    }
    loop((delay + 1.4) * 1000)
    return () => window.clearTimeout(timer)
  }, [blink, delay])

  return { scope, blink }
}

/**
 * The illustrated portrait as ink on a transparent sheet, so the paper shows through its whites,
 * with eyelids that blink now and then and whenever the pointer passes over the face.
 */
export function Portrait({ className, delay = 0 }: { className?: string; delay?: number }) {
  const { scope, blink } = useBlink({ delay })

  return (
    <motion.div
      ref={scope}
      onPointerEnter={() => void blink()}
      initial={{ opacity: 0, y: "6%", scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className={cn("relative", className)}
      style={{ aspectRatio: `${site.portrait.width} / ${site.portrait.height}` }}
    >
      <img
        src={site.portrait.src}
        alt=""
        width={site.portrait.width}
        height={site.portrait.height}
        draggable={false}
        fetchPriority="high"
        className="absolute inset-0 size-full select-none"
      />
      {eyes.map((e, i) => (
        <span
          key={i}
          data-lid
          aria-hidden="true"
          className="absolute origin-top rounded-b-[50%] border-b-[max(1.5px,0.16vw)] border-ink bg-(--lid)"
          style={{
            left: `${e.left}%`,
            top: `${e.top}%`,
            width: `${e.width}%`,
            height: `${e.height}%`,
            transform: "scaleY(0)",
          }}
        />
      ))}
    </motion.div>
  )
}
