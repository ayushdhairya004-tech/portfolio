import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"
import { useEffect, useRef, useState } from "react"

import { Burst } from "@/components/glyphs"
import { SplitHeading, ease } from "@/components/motion-text"
import { useBlink } from "@/components/portrait"
import { site } from "@/data/site"

export function About() {
  const a = site.about
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] })
  const spin = useTransform(scrollYProgress, [0, 1], [-90, 270])

  return (
    <section ref={section} id="about" aria-labelledby="about-title" className="paper relative px-[4vw] py-[clamp(3rem,6vw,5rem)]">
      <div className="mx-auto grid max-w-[1500px] gap-x-[4vw] gap-y-16 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.25fr)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_minmax(0,1fr)]">
        <SelectedPhoto scroll={scrollYProgress} />

        {/* Hello + bio */}
        <div className="flex flex-col gap-8 lg:pt-10">
          <div className="flex items-center gap-[0.25em] text-[clamp(3.5rem,7vw,7rem)]">
            <SplitHeading text="Hello" as="h2" className="leading-[0.8] tracking-[-0.03em]" />
            <motion.span aria-hidden="true" style={{ rotate: spin }} className="inline-block">
              <Burst className="size-[0.42em]" />
            </motion.span>
          </div>
          <span id="about-title" className="sr-only">
            About {site.name}
          </span>
          <div className="flex max-w-[52ch] flex-col gap-4 text-[clamp(0.98rem,1.1vw,1.08rem)] leading-relaxed">
            <Typewriter text={a.greeting} className="font-display text-lg font-extrabold [font-stretch:112%]" />
            {a.bio.map((para, i) => (
              <ScrubText key={i} text={para} />
            ))}
            {/* Availability, with the email as a marker-highlighted link */}
            <motion.p
              className="mt-2 font-display text-[clamp(1.05rem,1.3vw,1.25rem)] leading-snug font-extrabold [font-stretch:112%]"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.7, ease }}
            >
              I'm open to full-time roles and freelance projects. Hit me up at{" "}
              <a
                href={`mailto:${site.contact.email}`}
                data-cursor="Email me"
                className="relative isolate inline-block break-all text-ink after:absolute after:inset-x-0 after:bottom-[0.08em] after:-z-10 after:h-[0.45em] after:origin-left after:scale-x-100 after:bg-signal/35 after:transition-transform after:duration-500 hover:after:scale-x-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {site.contact.email}
              </a>
            </motion.p>
          </div>
        </div>

        {/* Skills */}
        <div className="flex flex-col gap-14 md:col-span-2 lg:col-span-1 lg:pt-10">
          <div className="flex flex-col gap-6">
            <SplitHeading text="Skills" as="h3" className="text-[clamp(1.6rem,2.6vw,2.4rem)] leading-none" />
            <ToolGrid />
            <ul className="flex flex-wrap gap-2" aria-label="What I do">
              {site.crafts.map((c, i) => (
                <motion.li
                  key={c}
                  initial={{ opacity: 0, y: -70, rotate: (i % 2 ? 1 : -1) * 14 }}
                  whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  whileHover={{ y: -3, rotate: i % 2 ? 2 : -2 }}
                  transition={{ delay: 0.35 + i * 0.08, type: "spring", stiffness: 380, damping: 11, mass: 0.8 }}
                  className="cursor-default rounded-full border-[1.5px] border-ink px-3.5 py-1.5 text-[13px] font-semibold transition-colors hover:bg-ink hover:text-paper"
                >
                  {c}
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Types itself out once in view, with a blinking caret. */
function Typewriter({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const inView = useInView(ref, { once: true, margin: "-10% 0px" })
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setN(text.length)
      return
    }
    const id = window.setInterval(() => {
      setN((v) => {
        if (v >= text.length) {
          window.clearInterval(id)
          return v
        }
        return v + 1
      })
    }, 55)
    return () => window.clearInterval(id)
  }, [inView, reduce, text])
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, n)}
        <span className="ml-0.5 inline-block h-[1em] w-[0.5ch] translate-y-[0.15em] animate-pulse bg-signal" />
      </span>
    </p>
  )
}

/** Paragraph whose words light up one by one as it scrolls through the screen. */
function ScrubText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 88%", "end 55%"] })
  const words = text.split(" ")
  return (
    <p ref={ref}>
      {words.map((w, i) => (
        <ScrubWord key={i} progress={scrollYProgress} at={i / words.length} span={1 / words.length} still={!!reduce}>
          {w}
        </ScrubWord>
      ))}
    </p>
  )
}

function ScrubWord({
  progress,
  at,
  span,
  still,
  children,
}: {
  progress: MotionValue<number>
  at: number
  span: number
  still: boolean
  children: string
}) {
  const opacity = useTransform(progress, [at, at + span * 4], [0.18, 1])
  return (
    <>
      <motion.span style={{ opacity: still ? 1 : opacity }}>{children}</motion.span>{" "}
    </>
  )
}

/**
 * Photo inside an editing-app selection box. On entry an editor cursor drags the corner handle and the
 * box grows to size, with the W/H readout counting up; then the photo tilts toward the pointer.
 */
function SelectedPhoto({ scroll }: { scroll: MotionValue<number> }) {
  const handles = [
    "top-0 left-0", "top-0 left-1/2", "top-0 left-full",
    "top-1/2 left-0", "top-1/2 left-full",
    "top-full left-0", "top-full left-1/2", "top-full left-full",
  ]
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: "-15% 0px" })
  const reduce = useReducedMotion()
  const size = useMotionValue(reduce ? 1 : 0.55)
  const cursor = useMotionValue(0)
  const cursorScale = useTransform(cursor, [0, 1], [0.6, 1])
  const [label, setLabel] = useState("")
  useEffect(() => {
    const update = (s: number) => setLabel(`W ${Math.round(1024 * s)}  H ${Math.round(1280 * s)}`)
    update(size.get())
    return size.on("change", update)
  }, [size])

  useEffect(() => {
    if (!inView || reduce) return
    void (async () => {
      await animate(cursor, 1, { duration: 0.35 })
      await animate(size, 1, { duration: 1.1, ease: [0.65, 0, 0.35, 1], delay: 0.15 })
      await animate(cursor, 0, { duration: 0.4, delay: 0.25 })
    })()
  }, [inView, reduce, size, cursor])

  // Pointer tilt, and a slow drift of the photo inside its box while scrolling
  const rx = useSpring(0, { stiffness: 150, damping: 15 })
  const ry = useSpring(0, { stiffness: 150, damping: 15 })
  const drift = useTransform(scroll, [0, 1], ["-5%", "5%"])

  // Grab the corner handle and drag to resize; it springs back to size on release.
  const dragging = useRef(false)
  const [grabbed, setGrabbed] = useState(false)
  const resizeTo = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    const s = Math.max((e.clientX - r.left) / r.width, (e.clientY - r.top) / (r.width * 1.25))
    size.set(Math.min(1.3, Math.max(0.4, s)))
  }

  return (
    <div
      ref={ref}
      className="relative mx-auto w-full max-w-[26rem] [perspective:1000px] md:mx-0"
      data-cursor="That's me"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || dragging.current) return
        const r = e.currentTarget.getBoundingClientRect()
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 14)
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 14)
      }}
      onPointerLeave={() => {
        rx.set(0)
        ry.set(0)
      }}
    >
      <motion.div className="relative aspect-[4/5] origin-top-left" style={{ scale: size, rotateX: rx, rotateY: ry }}>
        <motion.div
          className="absolute inset-0 border-[1.5px] border-signal"
          initial={{ clipPath: "inset(0 100% 100% 0)" }}
          animate={inView ? { clipPath: "inset(0 0% 0% 0)" } : undefined}
          transition={{ duration: 0.6, ease }}
        />
        {handles.map((pos, i) => (
          <motion.span
            key={pos}
            aria-hidden="true"
            className={`absolute z-10 size-2.5 -translate-x-1/2 -translate-y-1/2 border-[1.5px] border-signal bg-white ${pos}`}
            initial={{ scale: 0 }}
            animate={inView ? { scale: 1 } : undefined}
            transition={{ delay: 0.3 + i * 0.04, type: "spring", stiffness: 400, damping: 18 }}
          />
        ))}
        {/* Grab area on the bottom-right handle: drag it to resize */}
        <span
          role="presentation"
          data-cursor="Drag to resize"
          className={`absolute top-full left-full z-30 size-10 -translate-x-1/2 -translate-y-1/2 touch-none rounded-full ${grabbed ? "cursor-grabbing" : "cursor-nwse-resize"}`}
          onPointerDown={(e) => {
            e.preventDefault()
            e.currentTarget.setPointerCapture(e.pointerId)
            dragging.current = true
            setGrabbed(true)
            rx.set(0)
            ry.set(0)
          }}
          onPointerMove={(e) => dragging.current && resizeTo(e)}
          onPointerUp={() => {
            dragging.current = false
            setGrabbed(false)
            void animate(size, 1, { type: "spring", stiffness: 260, damping: 14 })
          }}
          onPointerCancel={() => {
            dragging.current = false
            setGrabbed(false)
            void animate(size, 1, { type: "spring", stiffness: 260, damping: 14 })
          }}
        >
          <motion.span
            aria-hidden="true"
            className="absolute inset-2 rounded-full border-[1.5px] border-signal"
            animate={grabbed ? { scale: 1.2, opacity: 1 } : { scale: [0.6, 1.25], opacity: [0.9, 0] }}
            transition={grabbed ? { duration: 0.2 } : { duration: 1.6, repeat: Infinity, ease: "easeOut", delay: 2 }}
          />
        </span>
        {/* Editor cursor dragging the bottom-right handle */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="absolute top-full left-full z-20 size-6 drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]"
          style={{ opacity: cursor, scale: cursorScale }}
        >
          <path d="M3 3 L3 19 L8 14.5 L11.5 21.5 L14.5 20 L11 13 L18 13 Z" className="fill-ink stroke-white" strokeWidth="1.5" strokeLinejoin="round" />
        </motion.svg>
        <div className="absolute inset-0 overflow-hidden">
          <InkSelf drift={reduce ? 0 : drift} inView={inView} />
        </div>
      </motion.div>
      <motion.p
        aria-hidden="true"
        className="mt-3 w-fit rounded-sm bg-signal px-2 py-0.5 font-display text-[11px] font-extrabold whitespace-pre text-white tabular-nums [font-stretch:112%]"
        initial={{ opacity: 0, y: -6 }}
        animate={inView ? { opacity: 1, y: 0 } : undefined}
        transition={{ delay: 0.4 }}
      >
        {label}
      </motion.p>
    </div>
  )
}

// Eye openings in the About drawing, as % of the image (1024 × 1280).
const aboutEyes = [
  { left: 41.8, top: 25.85, width: 6.7, height: 2.15, rotate: 4 },
  { left: 53.1, top: 25.7, width: 6.5, height: 2.15, rotate: -4 },
]

/**
 * The ink drawing of Dhairya: it settles in, breathes gently, and blinks smoothly now and then
 * (and when the pointer comes over it).
 */
function InkSelf({ drift, inView }: { drift: MotionValue<string> | number; inView: boolean }) {
  const { scope, blink } = useBlink({ delay: 1.2, close: 0.16, open: 0.24 })
  return (
    <motion.div
      ref={scope}
      onPointerEnter={() => void blink()}
      className="absolute bottom-[-8%] left-1/2 aspect-[4/5] h-[94%] -translate-x-1/2"
      style={{ y: drift }}
      initial={{ opacity: 0, scale: 1.08, filter: "blur(6px)" }}
      animate={inView ? { opacity: 1, scale: 1, filter: "blur(0px)" } : undefined}
      transition={{ delay: 0.2, duration: 1, ease }}
    >
      {/* Breathing: the chest rises a touch and the head bobs with it */}
      <motion.div
        className="absolute inset-0 origin-bottom"
        animate={{ scaleY: [1, 1.012, 1], y: ["0%", "-0.4%", "0%"] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <img src={site.about.photo} alt={`Drawing of ${site.name}`} loading="lazy" draggable={false} className="absolute inset-0 size-full select-none" />
        {aboutEyes.map((e, i) => (
          <span
            key={i}
            data-lid
            aria-hidden="true"
            className="absolute origin-top rounded-b-[55%] border-b-[1.5px] border-ink bg-(--lid)"
            style={{
              left: `${e.left}%`,
              top: `${e.top}%`,
              width: `${e.width}%`,
              height: `${e.height}%`,
              rotate: `${e.rotate}deg`,
              transform: "scaleY(0)",
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  )
}

function ToolGrid() {
  const ref = useRef<HTMLUListElement>(null)
  const show = useInView(ref, { once: true, amount: 0.5 })
  return (
    <ul ref={ref} className="grid w-fit grid-cols-4 gap-3" aria-label="Tools">
      {site.tools.map((tool, i) => (
        <ToolTile key={tool.code} code={tool.code} name={tool.name} index={i} show={show} />
      ))}
    </ul>
  )
}

/** App tile that flies in from a scattered spot, snaps into the grid, and flips over to show the tool's name. */
function ToolTile({ code, name, index, show }: { code: string; name: string; index: number; show: boolean }) {
  const scatter = [
    { x: -90, y: -60, rotate: -35 },
    { x: 20, y: -110, rotate: 25 },
    { x: 110, y: -40, rotate: 40 },
    { x: -120, y: 50, rotate: 30 },
    { x: 10, y: 120, rotate: -30 },
    { x: 100, y: 80, rotate: -20 },
  ][index % 6]
  return (
    <motion.li
      initial={{ opacity: 0, scale: 0.6, ...scatter }}
      animate={show ? { opacity: 1, scale: 1, x: 0, y: 0, rotate: 0 } : undefined}
      whileHover={{ y: -4 }}
      transition={{ delay: index * 0.06, type: "spring", stiffness: 220, damping: 16 }}
      className="group size-[clamp(3.6rem,5.2vw,4.6rem)] [perspective:600px]"
    >
      <span className="sr-only">{name}</span>
      <span
        aria-hidden="true"
        className="relative block size-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]"
      >
        <span className="absolute inset-0 grid place-items-center rounded-[22%] bg-ink font-display text-[clamp(1.2rem,1.8vw,1.6rem)] font-black text-paper [backface-visibility:hidden] [font-stretch:112%]">
          {code}
        </span>
        <span className="absolute inset-0 grid place-items-center rounded-[22%] border-[1.5px] border-ink bg-paper p-1 text-center font-display text-[10px] leading-tight font-extrabold uppercase [backface-visibility:hidden] [font-stretch:100%] [transform:rotateY(180deg)]">
          {name}
        </span>
      </span>
    </motion.li>
  )
}
