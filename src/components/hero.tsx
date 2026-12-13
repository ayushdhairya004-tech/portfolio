import { MapPin } from "lucide-react"
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from "motion/react"
import { useEffect, useRef, type ReactNode } from "react"

import { Burst, Club, Sparkle } from "@/components/glyphs"
import { Portrait } from "@/components/portrait"
import { site } from "@/data/site"

const ease = [0.22, 1, 0.36, 1] as const

// One load sequence, top to bottom: name, title, location, then the wordmark letters,
// the portrait settles into its slot, then the marks pop in.
const t = { name: 0.1, title: 0.22, place: 0.32, letters: 0.4, face: 0.75, marks: 1.3 }

/** Slides its content up from behind a mask. */
function Reveal({ children, delay, className }: { children: ReactNode; delay: number; className?: string }) {
  return (
    <span className={`inline-block overflow-hidden align-bottom ${className ?? ""}`}>
      <motion.span
        className="inline-block"
        initial={{ y: "105%" }}
        animate={{ y: 0 }}
        transition={{ delay, duration: 0.8, ease }}
      >
        {children}
      </motion.span>
    </span>
  )
}

type WaveInput = {
  mouseX: MotionValue<number>
  ripple: MotionValue<number>
  scroll: MotionValue<number>
  /** Pointer speed along the word, for the liquid lean */
  speed: MotionValue<number>
  /** Each letter's extra room on either side, summed into `grown` so the word can stay centred */
  room: number[]
  grown: MotionValue<number>
}

/**
 * One letter of the wordmark, magnified like an icon in the Mac Dock: it swells from the baseline as the
 * pointer nears, its neighbours swell less, and they all make room. Springs are soft and a little
 * bouncy, and letters lean with the pointer's speed, so the word moves like water. A ripple runs
 * through it now and then, and the letters scatter as the page scrolls away.
 */
function Wave({ i, n, input, children }: { i: number; n: number; input: WaveInput; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const pos = i / (n - 1)
  const size = useRef({ c: 0, w: 0, h: 0 })
  const room = useRef(0)
  const target = useTransform([input.mouseX, input.ripple], ([mx, rp]: number[]) => {
    const el = ref.current
    if (!el) return 0
    // Resting centre: the box's current centre, less the room this letter is taking right now.
    const r = el.getBoundingClientRect()
    const w = r.width - room.current * 2
    size.current = { c: r.left + r.width / 2, w, h: r.height }
    const near = mx < 0 ? 0 : Math.exp(-(((mx - size.current.c) / (w * 1.3)) ** 2))
    const wave = Math.exp(-((pos - rp) ** 2) / 0.012) * 0.7
    return Math.max(near, wave)
  })
  const mag = useSpring(target, { stiffness: 190, damping: 13, mass: 0.7 })
  const scale = useTransform(mag, (m) => 1 + m * 0.34)
  const margin = useTransform(mag, (m) => (m * 0.34 * size.current.w) / 2)
  useEffect(
    () =>
      margin.on("change", (v) => {
        room.current = v
        input.room[i] = v
        input.grown.set(input.room.reduce((a, b) => a + (b || 0), 0))
      }),
    [margin, input, i],
  )
  // Liquid lean: letters near the pointer tip in the direction it's moving, then slosh back.
  const leanTarget = useTransform([input.speed, mag], ([v, m]: number[]) => Math.max(-14, Math.min(14, (-v / 140) * m)))
  const lean = useSpring(leanTarget, { stiffness: 140, damping: 8, mass: 0.6 })
  const dir = i % 2 ? 1 : -1
  const scatterY = useTransform(input.scroll, [0, 1], [0, dir * (30 + ((i * 37) % 70))])
  const tilt = useTransform(input.scroll, [0, 1], [0, dir * (4 + ((i * 53) % 9))])
  const lift = useTransform([mag, scatterY], ([m, sy]: number[]) => sy - m * 0.05 * size.current.h)
  return (
    <motion.span ref={ref} className="inline-block" style={{ marginLeft: margin, marginRight: margin }}>
      <motion.span className="inline-block origin-bottom" style={{ y: lift, rotate: tilt, scale, skewX: lean }}>
        {children}
      </motion.span>
    </motion.span>
  )
}

export function Hero() {
  const letters = site.wordmark.split("")
  const ref = useRef<HTMLElement>(null)
  // As the page scrolls away the sheet's contents drift up slower than the page and the marks spin.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const drift = useTransform(scrollYProgress, [0, 1], ["0%", "12%"])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  const spin = useTransform(scrollYProgress, [0, 1], [0, 270])

  // Wordmark motion: pointer position along the word, and a ripple that sweeps through it now and then.
  const reduce = useReducedMotion()
  const mouseX = useMotionValue(-1)
  const ripple = useMotionValue(-1)
  const sendRipple = () => {
    if (reduce) return
    ripple.set(-0.25)
    void animate(ripple, 1.25, { duration: 1.1, ease: "linear" })
  }
  useEffect(() => {
    if (reduce) return
    let timer: number
    const loop = (wait: number) => {
      timer = window.setTimeout(() => {
        if (mouseX.get() < 0) sendRipple()
        loop(6500)
      }, wait)
    }
    loop((t.letters + 0.9) * 1000)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce])
  const speed = useVelocity(mouseX)
  const room = useRef<number[]>([]).current
  const grown = useMotionValue(0)
  // The word grows evenly to both sides while magnified, without moving the name and year above it.
  const pull = useTransform(grown, (g) => -g)
  const wave: WaveInput = { mouseX, ripple, scroll: reduce ? ripple : scrollYProgress, speed, room, grown }

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="paper relative isolate flex min-h-[60svh] flex-col items-center justify-center overflow-hidden px-[5vw] pt-24 pb-10 font-display text-ink md:min-h-[82dvh] md:px-[4vw]"
    >
      <motion.div className="w-fit max-w-full" style={{ y: drift, opacity: fade }}>
        {/* Who: name, title, location on the left; year on the right */}
        <div className="mb-[1.6vw] flex items-end justify-between gap-6">
          <div className="flex flex-col gap-[clamp(0.35rem,0.6vw,0.6rem)]">
            <h1 id="hero-title" className="flex flex-col items-start leading-[0.9]">
              <Reveal delay={t.name} className="pb-[0.06em]">
                <span className="block text-[clamp(1.75rem,4vw,3.9rem)] font-black tracking-[-0.02em] uppercase [font-stretch:125%]">
                  {site.name}
                </span>
              </Reveal>
              <span className="sr-only">, </span>
              <Reveal delay={t.title} className="mt-[clamp(0.3rem,0.5vw,0.5rem)]">
                <span className="block text-[clamp(0.72rem,1.3vw,1.25rem)] leading-[1.15] font-extrabold uppercase [font-stretch:112%]">
                  {site.roles.join(" / ")}
                </span>
              </Reveal>
            </h1>
            <Reveal delay={t.place}>
              <span className="flex items-center gap-[0.4em] text-[clamp(0.78rem,1.05vw,1rem)] font-medium [font-stretch:100%]">
                <MapPin aria-hidden="true" className="size-[1.1em] shrink-0" strokeWidth={2.25} />
                {site.location}
              </span>
            </Reveal>
          </div>
          <Reveal delay={t.place}>
            <span className="block text-[clamp(0.72rem,1.3vw,1.25rem)] font-extrabold uppercase [font-stretch:112%]">
              {site.year}
            </span>
          </Reveal>
        </div>

        {/* PORTF(face)LIO */}
        <motion.div
          role="img"
          style={{ marginLeft: pull, marginRight: pull }}
          aria-label={site.wordmark}
          onPointerMove={(e) => !reduce && e.pointerType === "mouse" && mouseX.set(e.clientX)}
          onPointerLeave={() => mouseX.set(-1)}
          onClick={sendRipple}
          className="flex flex-nowrap items-end text-[12.6vw] leading-[0.8] font-black tracking-[-0.03em] whitespace-nowrap [font-stretch:125%] md:text-[12vw] xl:text-[11.2vw]"
        >
          {letters.map((ch, i) =>
            i === site.portraitAt ? [
              <Wave key={i} i={i} n={letters.length} input={wave}>
                <span aria-hidden="true" data-cursor="Hi!" className="relative mx-[0.01em] inline-block h-[0.8em] w-[0.86em] align-bottom">
                  <Portrait
                    delay={t.face}
                    className="absolute bottom-[-0.03em] left-1/2 h-[1.1em] -translate-x-1/2"
                  />
                </span>
              </Wave>,
            ] : (
              <Wave key={i} i={i} n={letters.length} input={wave}>
                <Reveal delay={t.letters + i * 0.035} className="pt-[0.02em]">
                  <span aria-hidden="true">{ch}</span>
                </Reveal>
              </Wave>
            ),
          )}
        </motion.div>
      </motion.div>

      {/* The three marks */}
      <motion.div aria-hidden="true" style={{ rotate: spin }} className="mt-[clamp(2rem,4vw,3.5rem)] flex items-center gap-[clamp(0.6rem,1.2vw,1.1rem)]">
        {[Burst, Sparkle, Club].map((Mark, i) => (
          <motion.span
            key={i}
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: t.marks + i * 0.08, type: "spring", stiffness: 300, damping: 16 }}
            className="block"
          >
            <Mark className="size-[clamp(1.3rem,2.3vw,2.1rem)]" />
          </motion.span>
        ))}
      </motion.div>
    </section>
  )
}
