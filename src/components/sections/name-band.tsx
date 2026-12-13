import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react"
import { useRef, type ReactNode } from "react"

import { Burst, Club, Sparkle } from "@/components/glyphs"
import { tornClip } from "@/components/torn"
import { site } from "@/data/site"

const clip = tornClip({ depth: 6, seed: 11 })

/** Torn black strip with the name running across it. Scrolling speeds it up and leans it. */
export function NameBand() {
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const skew = useTransform(velocity, [-2500, 2500], [10, -10])

  return (
    <section aria-label={`${site.name}, ${site.roles.join(" and ")}`} className="paper relative z-10 overflow-x-clip py-[clamp(2.5rem,5vw,4.5rem)]">
      <div className="relative -rotate-2 drop-shadow-[0_18px_22px_rgba(0,0,0,0.28)]">
        <div data-dark className="relative bg-ink py-[clamp(2.5rem,6vw,6rem)] text-paper" style={{ clipPath: clip }}>
          <Marquee velocity={velocity} skew={skew} base={-3}>
            <BandText />
          </Marquee>
        </div>
      </div>
    </section>
  )
}

function BandText() {
  const marks = [Burst, Sparkle, Club]
  return (
    <span className="flex items-center gap-[3vw] pr-[3vw] font-display text-[clamp(3.5rem,10vw,10rem)] leading-none font-black uppercase [font-stretch:125%]">
      {[site.name, ...site.roles].map((word, i) => {
        const Mark = marks[i % marks.length]
        return (
          <span key={word} className="flex items-center gap-[3vw] whitespace-nowrap">
            {word}
            <Mark aria-hidden="true" className="size-[0.45em] shrink-0" />
          </span>
        )
      })}
    </span>
  )
}

const wrap = (min: number, max: number, v: number) => {
  const r = max - min
  return ((((v - min) % r) + r) % r) + min
}

/** Endless row that drifts on its own and reacts to how fast the page is scrolled. */
function Marquee({
  children,
  base,
  velocity,
  skew,
}: {
  children: ReactNode
  base: number
  velocity: MotionValue<number>
  skew: MotionValue<number>
}) {
  const baseX = useMotionValue(0)
  const factor = useTransform(velocity, [0, 1000], [0, 4], { clamp: false })
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`)
  const direction = useRef(1)
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

  useAnimationFrame((_, delta) => {
    if (reduce) return
    let move = direction.current * base * (delta / 1000)
    const f = factor.get()
    if (f < 0) direction.current = -1
    else if (f > 0) direction.current = 1
    move += direction.current * move * Math.abs(f)
    baseX.set(baseX.get() + move)
  })

  return (
    <div aria-hidden="true" className="overflow-hidden whitespace-nowrap">
      <motion.div className="flex w-max" style={{ x, skewX: skew }}>
        {children}
        {children}
      </motion.div>
    </div>
  )
}
