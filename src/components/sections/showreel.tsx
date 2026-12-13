import { useGSAP } from "@gsap/react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Play } from "lucide-react"
import { motion, useMotionValue, useSpring } from "motion/react"
import { lazy, Suspense, useEffect, useRef, useState } from "react"

import { VideoDialog, type VideoItem } from "@/components/video-dialog"
import { site } from "@/data/site"

gsap.registerPlugin(ScrollTrigger, useGSAP)

const HalftoneCanvas = lazy(() => import("@/components/halftone-canvas"))

/**
 * The reel emerges from the paper as it scrolls in: SHOW and REEL rise out of the sheet, a frame outline
 * draws itself on the grid, ink floods it from the centre, the halftone video develops like a print and
 * the frame lifts off the page. Then (desktop) the section pins and the print grows to full screen
 * while the two words slide apart.
 */
function emerge(section: HTMLElement, end: string) {
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: section, start: "top 92%", end, scrub: 1 },
  })
  tl.fromTo(
    "[data-reel-rise]",
    { clipPath: "inset(100% -5% -10% -5%)", yPercent: 45, y: 0 },
    { clipPath: "inset(-10% -5% -10% -5%)", yPercent: 0, y: 0, duration: 0.45, stagger: 0.12, ease: "power2.out" },
    0,
  )
    .fromTo("[data-reel-outline] rect", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3 }, 0.22)
    .fromTo(
      "[data-reel-ink]",
      { clipPath: "circle(0% at 50% 50%)" },
      { clipPath: "circle(75% at 50% 50%)", duration: 0.3, ease: "power2.in" },
      0.45,
    )
    .fromTo("[data-reel-media]", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.25 }, 0.66)
    .fromTo("[data-reel-shadow]", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.72)
    .fromTo("[data-reel-lift]", { y: 30 }, { y: 0, duration: 0.3 }, 0.7)
    .fromTo("[data-reel-tape]", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.15, stagger: 0.05 }, 0.82)
}

export function Showreel() {
  const section = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const items: VideoItem[] = [
    { title: site.showreel.title, subtitle: site.showreel.runtime, video: site.showreel.video, poster: site.showreel.poster, format: "landscape" },
  ]
  const reel = site.showreel

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        emerge(section.current!, "top 8%")
        const tl = gsap.timeline({
          scrollTrigger: { trigger: section.current, start: "top top", end: "+=90%", scrub: 1, pin: true },
        })
        tl.fromTo("[data-reel-frame]", { scale: 0.52, rotate: -5 }, { scale: 1, rotate: 0, ease: "none" }, 0)
          .fromTo("[data-reel-show]", { xPercent: 0 }, { xPercent: -60, opacity: 0.15, ease: "none" }, 0)
          .fromTo("[data-reel-reel]", { xPercent: 0 }, { xPercent: 60, opacity: 0.15, ease: "none" }, 0)
          .to("[data-reel-tape]", { opacity: 0, ease: "none", duration: 0.3 }, 0)
      })
      // Phones: no pinning. The words slide in from the sides and the frame straightens as it scrolls up.
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        emerge(section.current!, "top 15%")
        const st = { trigger: section.current, start: "top 85%", end: "center 45%", scrub: 1 }
        gsap.fromTo("[data-reel-frame]", { rotate: -4, scale: 0.9 }, { rotate: 0, scale: 1, ease: "none", scrollTrigger: st })
        gsap.fromTo("[data-reel-show]", { xPercent: -40 }, { xPercent: 0, ease: "none", scrollTrigger: st })
        gsap.fromTo("[data-reel-reel]", { xPercent: 40 }, { xPercent: 0, ease: "none", scrollTrigger: st })
      })
    },
    { scope: section },
  )

  return (
    <section ref={section} id="reel" aria-labelledby="reel-title" className="paper relative flex flex-col gap-3 overflow-hidden px-[5vw] py-12 md:block md:h-dvh md:p-0">
      <h2 id="reel-title" className="sr-only">
        {reel.title}
      </h2>

      <div aria-hidden="true" className="pointer-events-none contents font-display font-black text-ink uppercase [font-stretch:125%] md:absolute md:inset-0 md:block">
        <span data-reel-show className="order-1 block font-display text-[21vw] leading-[0.8] font-black tracking-[-0.03em] uppercase [font-stretch:125%] md:absolute md:top-[3vh] md:left-[4vw] md:text-[18vw]">
          <span data-reel-rise className="block">Show</span>
        </span>
        <span data-reel-reel className="order-3 block self-end font-display text-[21vw] leading-[0.8] font-black tracking-[-0.03em] uppercase [font-stretch:125%] md:absolute md:right-[4vw] md:bottom-[7vh] md:text-[18vw]">
          <span data-reel-rise className="block">Reel</span>
        </span>
      </div>

      <div data-reel-lift className="order-2 md:absolute md:inset-0 md:grid md:place-items-center">
        <div
          data-reel-frame
          data-dark
          data-cursor="Play"
          className="relative aspect-video w-full rounded-[4px] md:w-[min(96vw,calc(94dvh*16/9))]"
        >
          {/* Outline drawn on the grid first */}
          <svg data-reel-outline aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
            <rect x="0" y="0" width="100%" height="100%" rx="4" pathLength={1} strokeDasharray="1 1" vectorEffect="non-scaling-stroke" className="fill-none stroke-ink stroke-[1.5]" />
          </svg>
          {/* Shadow fades in as the print lifts off the page */}
          <span data-reel-shadow aria-hidden="true" className="absolute inset-0 rounded-[4px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)]" />

          <div data-reel-ink className="absolute inset-0 overflow-hidden rounded-[4px] bg-ink">
            <div data-reel-media className="absolute inset-0">
              <Suspense fallback={<img src={reel.poster} alt="" className="absolute inset-0 size-full object-cover grayscale" />}>
                <HalftoneCanvas src={reel.poster} video={reel.video || undefined} />
              </Suspense>
              <ReelOverlay />
            </div>

          <button
            type="button"
            onClick={() =>
              setOpen(0)
            }
            className="group absolute inset-0 grid place-items-center focus-visible:outline-none"
            aria-label={`Play ${reel.title}`}
          >
            <MagneticDisc />
          </button>
          </div>

          {/* Tape strips while it is still a small print */}
          <span data-reel-tape aria-hidden="true" className="absolute -top-1 left-[8%] h-[7%] w-[16%] -rotate-6 bg-paper/80 shadow-sm" />
          <span data-reel-tape aria-hidden="true" className="absolute -top-1 right-[8%] h-[7%] w-[16%] rotate-[5deg] bg-paper/80 shadow-sm" />
        </div>
      </div>

      <VideoDialog items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </section>
  )
}

/** Camera-viewfinder overlay: REC light, running timecode, corner marks. */
function ReelOverlay() {
  const [frames, setFrames] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setFrames((f) => f + 1), 1000 / 24)
    return () => window.clearInterval(id)
  }, [])
  const pad = (n: number) => String(n).padStart(2, "0")
  const s = Math.floor(frames / 24)
  const tc = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(frames % 24)}`

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 font-display text-[clamp(10px,1.1vw,15px)] font-bold text-paper uppercase [font-stretch:112%]">
      <span className="absolute top-[5%] left-[4%] flex items-center gap-2">
        <span className="size-[0.8em] animate-pulse rounded-full bg-signal" /> Rec
      </span>
      <span className="absolute top-[5%] right-[4%] tabular-nums">{tc}</span>
      <span className="absolute bottom-[5%] left-[4%]">{site.showreel.title}</span>
      <span className="absolute right-[4%] bottom-[5%]">{site.showreel.runtime}</span>
      {["top-[3%] left-[2%] border-t-2 border-l-2", "top-[3%] right-[2%] border-t-2 border-r-2", "bottom-[3%] left-[2%] border-b-2 border-l-2", "right-[2%] bottom-[3%] border-r-2 border-b-2"].map((c) => (
        <span key={c} className={`absolute size-[4%] border-paper/80 ${c}`} />
      ))}
    </div>
  )
}

/** Play disc that leans toward the pointer. */
function MagneticDisc() {
  const ref = useRef<HTMLSpanElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 200, damping: 18 })
  const y = useSpring(my, { stiffness: 200, damping: 18 })

  useEffect(() => {
    const el = ref.current?.closest("button")
    if (!el) return
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      mx.set((e.clientX - (r.left + r.width / 2)) * 0.12)
      my.set((e.clientY - (r.top + r.height / 2)) * 0.12)
    }
    const reset = () => {
      mx.set(0)
      my.set(0)
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", reset)
    return () => {
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", reset)
    }
  }, [mx, my])

  return (
    <motion.span
      ref={ref}
      style={{ x, y }}
      className="grid size-[clamp(64px,8vw,112px)] place-items-center rounded-full bg-paper text-ink shadow-lg ring-ink transition-[box-shadow] group-focus-visible:ring-4"
    >
      <Play aria-hidden="true" className="ml-1 size-[38%] fill-current" />
    </motion.span>
  )
}
