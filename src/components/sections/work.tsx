import { useGSAP } from "@gsap/react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowDown, ArrowLeftToLine, ArrowRightToLine, ArrowUp, ArrowUpRight, Play } from "lucide-react"
import { AnimatePresence, motion, useInView, useMotionValue, type MotionValue } from "motion/react"
import { useEffect, useRef, useState } from "react"

import { Burst, Club, Sparkle } from "@/components/glyphs"
import { SplitHeading, ease } from "@/components/motion-text"
import { scrollToY } from "@/components/smooth-scroll"
import { VideoDialog, type VideoItem } from "@/components/video-dialog"
import { site, type Project } from "@/data/site"

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Vertical offsets so the discs don't sit on one line.
const offsets = ["-6vh", "8vh", "-2vh", "10vh", "-8vh", "4vh"]
const chapterMarks = [Burst, Sparkle, Club]
const projects = site.projects
const chapters = site.categories.map((name) => ({
  name,
  items: projects.filter((p) => p.category === name),
}))
const pad = (n: number) => String(n).padStart(2, "0")
// Phones: the scroll trigger that drives each chapter row, so the jump buttons can scroll the page to it.
const rowTriggers = new Map<HTMLElement, ScrollTrigger>()
// …and each row's progress bar, which the page scroll fills on phones.
const rowProgress = new WeakMap<HTMLElement, MotionValue<number>>()
// Everything on the wall, in wall order, for the player's previous and next arrows.
const playlist: VideoItem[] = projects.map((p) => ({
  title: p.title,
  subtitle: `${p.type}, ${p.year}`,
  video: p.video,
  poster: p.poster,
  format: p.format,
}))

export function Work() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const wall = useRef<ScrollTrigger | null>(null)
  const progress = useMotionValue(0)
  const inView = useInView(section, { margin: "-45% 0px -45% 0px" })
  // Skip the whole videos section: back up to the showreel, or on past the last video to About.
  const skip = (to: "up" | "down") => {
    const el = document.getElementById(to === "up" ? "reel" : "about")
    if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY)
  }

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const discs = gsap.utils.toArray<HTMLElement>("[data-disc]")

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!
        const distance = () => el.scrollWidth - window.innerWidth

        const slide = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 1,
            pin: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => progress.set(self.progress),
          },
        })
        wall.current = slide.scrollTrigger ?? null

        // Chapter numbers slide against the wall for depth.
        gsap.utils.toArray<HTMLElement>("[data-chapter-num]").forEach((n) => {
          gsap.fromTo(
            n,
            { xPercent: 30 },
            { xPercent: -30, ease: "none", scrollTrigger: { trigger: n, containerAnimation: slide, start: "left right", end: "right left", scrub: true } },
          )
        })

        discs.forEach((d) => {
          const along = { trigger: d, containerAnimation: slide, start: "left right", end: "right left", scrub: true }
          // Each disc spins as the wall slides past...
          gsap.fromTo(d.querySelector("[data-spin]"), { rotate: -140 }, { rotate: 220, ease: "none", scrollTrigger: along })
          // ...and swings gently, facing you square-on as it crosses the middle.
          gsap.fromTo(
            d.querySelector("[data-swing]"),
            { rotateY: 14, scale: 0.86 },
            {
              keyframes: { rotateY: [14, 0, -14], scale: [0.86, 1, 0.86], easeEach: "none" },
              ease: "none",
              scrollTrigger: along,
            },
          )
        })
      })

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        // Each chapter holds still while scrolling down slides its row of discs along.
        gsap.utils.toArray<HTMLElement>("[data-chapter-block]").forEach((block) => {
          const row = block.querySelector<HTMLElement>("[data-chapter-row]")
          if (!row) return
          // The page scroll slides the discs with a transform (as on desktop); setting a pinned row's
          // scrollLeft is ignored by iOS Safari. The row stops being a swipe area meanwhile.
          row.scrollLeft = 0
          row.style.overflowX = "clip"
          const items = Array.from(row.children) as HTMLElement[]
          const max = () => {
            const last = items[items.length - 1]
            const pad = parseFloat(getComputedStyle(row).paddingRight) || 0
            return Math.max(0, last.offsetLeft + last.offsetWidth + pad - row.clientWidth)
          }
          const slide = gsap.fromTo(
            items,
            { x: 0 },
            {
              x: () => -max(),
              ease: "none",
              scrollTrigger: {
                trigger: block,
                start: "center center",
                end: () => `+=${max() * 1.1}`,
                pin: true,
                pinSpacing: true, // the track is a flex column, where GSAP would otherwise leave no room
                scrub: 0.5,
                invalidateOnRefresh: true,
                onUpdate: (self) => rowProgress.get(row)?.set(self.progress),
              },
            },
          )
          if (slide.scrollTrigger) rowTriggers.set(row, slide.scrollTrigger)
        })
        discs.forEach((d) => {
          gsap.fromTo(
            d.querySelector("[data-spin]"),
            { rotate: -90 },
            { rotate: 180, ease: "none", scrollTrigger: { trigger: d, start: "top bottom", end: "bottom top", scrub: true } },
          )
        })
        return () => {
          document.querySelectorAll<HTMLElement>("[data-chapter-row]").forEach((row) => {
            row.style.overflowX = ""
            rowTriggers.delete(row)
          })
        }
      })
    },
    { scope: section },
  )


  return (
    <section ref={section} id="work" aria-labelledby="work-title" className="paper relative overflow-hidden md:h-dvh">
      {/* Jump to the first or last video, with progress through the wall between (desktop) */}
      <div className="absolute bottom-[5vh] left-[4vw] z-20 hidden items-center gap-3 md:flex">
        <WallButton label="Back to the first video" onClick={() => wall.current && scrollToY(wall.current.start)}>
          <ArrowLeftToLine className="size-5" aria-hidden="true" />
        </WallButton>
        <span aria-hidden="true" className="h-[3px] w-[clamp(6rem,12vw,11rem)] overflow-hidden rounded-full bg-ink/15">
          <motion.span className="block h-full origin-left rounded-full bg-ink" style={{ scaleX: progress }} />
        </span>
        <WallButton label="Jump to the last video" onClick={() => wall.current && scrollToY(wall.current.end)}>
          <ArrowRightToLine className="size-5" aria-hidden="true" />
        </WallButton>
      </div>

      <div
        ref={track}
        className="flex flex-col gap-12 px-[6vw] py-14 md:h-full md:flex-row md:items-center md:gap-[1.5vw] md:px-[4vw] md:py-0"
      >
        {/* Title panel */}
        <div className="flex shrink-0 flex-col gap-6 md:h-full md:w-[42vw] md:justify-end md:pr-[4vw] md:pb-[12vh]">
          <SplitHeading
            text="Selected work"
            className="text-[13vw] leading-[0.82] tracking-[-0.03em] md:text-[clamp(3rem,5.4vw,6.5rem)]"
          />
          <ul className="flex flex-col gap-1.5 font-display text-sm font-extrabold uppercase [font-stretch:112%]">
            {chapters.map((c, i) => (
              <li key={c.name} className="flex items-center gap-2">
                <Mark index={i} /> {c.name}
              </li>
            ))}
          </ul>
        </div>

        {chapters.map((c, ci) => (
          <div key={c.name} data-chapter-block className="flex flex-col gap-12 md:contents">
            <Chapter index={ci} name={c.name} count={c.items.length} />
            <ChapterRow>
              {c.items.map((p) => {
                const i = projects.indexOf(p)
                return <Disc key={p.slug} project={p} index={i} offset={offsets[i % offsets.length]} onOpen={() => setOpen(i)} />
              })}
            </ChapterRow>
          </div>
        ))}

        {/* End panel */}
        <a
          href="#contact"
          data-cursor="Say hi"
          className="group flex shrink-0 flex-col items-start gap-4 font-display font-black uppercase [font-stretch:125%] md:pr-[6vw] md:pl-[4vw]"
        >
          <span className="text-[clamp(2rem,4.5vw,4.5rem)] leading-[0.85]">
            More cuts
            <br />
            on request
          </span>
          <span className="flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm text-paper [font-stretch:112%]">
            Get in touch
            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
          </span>
        </a>
      </div>

      {/* Skip arrows, bottom-right, shown only while the videos section is on screen */}
      <AnimatePresence>
        {inView && (
          <motion.div
            className="fixed right-[4vw] bottom-[5vh] z-40 flex flex-col gap-2 max-md:right-4 max-md:bottom-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.3, ease }}
          >
            <WallButton label="Skip back to the showreel" onClick={() => skip("up")}>
              <ArrowUp className="size-5" aria-hidden="true" />
            </WallButton>
            <WallButton label="Skip past the videos" onClick={() => skip("down")}>
              <ArrowDown className="size-5" aria-hidden="true" />
            </WallButton>
          </motion.div>
        )}
      </AnimatePresence>

      <VideoDialog items={playlist} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </section>
  )
}

/**
 * Phones: a sideways swipe row per chapter, with first/last buttons and its own progress bar.
 * Desktop: the row dissolves (display: contents) so its discs join the sliding wall.
 */
function ChapterRow({ children }: { children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null)
  const progress = useMotionValue(0)
  useEffect(() => {
    const el = row.current
    if (el) rowProgress.set(el, progress)
  }, [progress])
  const onScroll = () => {
    const el = row.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    progress.set(max > 0 ? el.scrollLeft / max : 0)
  }
  const jump = (to: "start" | "end") => {
    const el = row.current
    if (!el) return
    // While a row is driven by the page scroll, jump by scrolling the page to the row's start or end.
    const st = rowTriggers.get(el)
    if (st) {
      scrollToY(to === "start" ? st.start : st.end)
      return
    }
    el.scrollTo({ left: to === "start" ? 0 : el.scrollWidth, behavior: "smooth" })
  }
  return (
    <div className="-mt-8 flex flex-col gap-1 md:contents">
      <div
        ref={row}
        data-chapter-row
        onScroll={onScroll}
        className="relative -mx-[6vw] flex scroll-px-[6vw] motion-reduce:snap-x motion-reduce:snap-mandatory gap-4 overflow-x-auto px-[6vw] pt-2 pb-16 [scrollbar-width:none] md:contents [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div className="-mt-10 flex items-center gap-3 md:hidden">
        <WallButton label="Back to the first video" small onClick={() => jump("start")}>
          <ArrowLeftToLine className="size-4" aria-hidden="true" />
        </WallButton>
        <span aria-hidden="true" className="h-[3px] flex-1 overflow-hidden rounded-full bg-ink/15">
          <motion.span className="block h-full origin-left rounded-full bg-ink" style={{ scaleX: progress }} />
        </span>
        <WallButton label="Jump to the last video" small onClick={() => jump("end")}>
          <ArrowRightToLine className="size-4" aria-hidden="true" />
        </WallButton>
      </div>
    </div>
  )
}

function WallButton({ label, onClick, small = false, children }: { label: string; onClick: () => void; small?: boolean; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.92 }}
      className={`grid ${small ? "size-10" : "size-12"} shrink-0 place-items-center rounded-full border-[1.5px] border-ink bg-paper text-ink transition-colors hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
    >
      {children}
    </motion.button>
  )
}

function Mark({ index }: { index: number }) {
  const M = chapterMarks[index % chapterMarks.length]
  return <M aria-hidden="true" className="size-3.5 shrink-0" />
}

/** Divider between chapters: a huge outlined number with the chapter name across it. */
function Chapter({ index, name, count }: { index: number; name: string; count: number }) {
  const Mark = chapterMarks[index % chapterMarks.length]
  return (
    <div className="relative flex shrink-0 flex-col justify-center gap-3 max-md:pt-2 md:h-full md:w-[30vw] md:px-[3vw]">
      <span
        data-chapter-num
        aria-hidden="true"
        className="pointer-events-none font-display text-[clamp(7rem,22vw,22rem)] leading-[0.75] font-black text-transparent [-webkit-text-stroke:1.5px_var(--color-ink)] [font-stretch:125%] max-md:absolute max-md:top-4 max-md:right-0 max-md:text-[5.5rem] md:absolute md:top-1/2 md:left-0 md:-translate-y-1/2"
      >
        {pad(index + 1)}
      </span>
      <motion.h3
        className="relative flex flex-col gap-3 font-display text-[clamp(1.9rem,3.6vw,3.6rem)] leading-[0.85] font-black uppercase [font-stretch:125%]"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px -10% -10% 0px" }}
        transition={{ duration: 0.8, ease }}
      >
        <Mark aria-hidden="true" className="size-[0.7em]" />
        <span className="max-w-[9ch]">{name}</span>
        <span className="font-display text-sm font-extrabold tracking-[0.08em] text-ink/60 [font-stretch:112%]">
          {count} {count === 1 ? "video" : "videos"}
          <span className="md:hidden"> · swipe</span>
        </span>
      </motion.h3>
    </div>
  )
}

function Disc({ project: p, index, offset, onOpen }: { project: Project; index: number; offset: string; onOpen: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [previewing, setPreviewing] = useState(false)
  const canPreview = p.video.startsWith("/")

  // Muted preview on hover; nothing downloads until then.
  const startPreview = () => {
    if (!canPreview || !window.matchMedia("(hover: hover)").matches) return
    const v = video.current
    if (!v) return
    if (!v.getAttribute("src")) v.src = p.video
    v.play().then(() => setPreviewing(true)).catch(() => {})
  }
  const stopPreview = () => {
    video.current?.pause()
    setPreviewing(false)
  }

  return (
    <div
      data-disc
      data-index={index}
      className="flex shrink-0 snap-start flex-col [perspective:3200px] md:translate-y-(--o)"
      style={{ "--o": offset } as React.CSSProperties}
    >
      <div data-swing className="[transform-style:preserve-3d]">
        <motion.button
          type="button"
          onClick={onOpen}
          onHoverStart={startPreview}
          onHoverEnd={stopPreview}
          data-cursor="Play"
          aria-label={`Play ${p.title}`}
          className="group relative block size-[min(66vw,20rem)] rounded-full outline-offset-8 focus-visible:outline-2 focus-visible:outline-ink md:size-[clamp(17rem,31vw,34rem)]"
          initial={{ opacity: 0, scale: 0.6, rotate: -60 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          whileHover={{ scale: 1.04, y: -8 }}
          transition={{ type: "spring", stiffness: 140, damping: 18 }}
        >
          <span className="absolute inset-0 rounded-full shadow-[0_40px_60px_-28px_rgba(0,0,0,0.55),0_8px_18px_-8px_rgba(0,0,0,0.3)]" />
          <span data-spin className="absolute inset-0 overflow-hidden rounded-full bg-ink">
            <img src={p.poster} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
            <video
              ref={video}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${previewing ? "opacity-100" : "opacity-0"}`}
            />
            {/* Iridescent sheen and polished rim */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full opacity-70 mix-blend-soft-light"
              style={{
                background:
                  "conic-gradient(from 20deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.75) 25deg, rgba(255,255,255,0) 60deg, rgba(255,255,255,0) 160deg, rgba(255,255,255,0.6) 200deg, rgba(255,255,255,0) 240deg)",
              }}
            />
            <span aria-hidden="true" className="absolute inset-0 rounded-full shadow-[inset_0_0_0_clamp(2px,0.35vw,5px)_rgba(255,255,255,0.45),inset_0_0_30px_rgba(0,0,0,0.35)]" />
          </span>
          {/* Play icon in the centre, which stays still while the print spins */}
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 grid size-[22%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper/90 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.5),inset_0_0_0_1.5px_rgba(18,18,18,0.12)] backdrop-blur-sm transition-transform duration-300 group-hover:scale-110"
          >
            <Play className="ml-[8%] size-[42%] fill-ink text-ink" strokeWidth={1.5} />
          </span>
        </motion.button>
      </div>
    </div>
  )
}
