import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react"
import { useEffect, useState } from "react"

/**
 * Custom cursor: an ink dot that tracks the pointer exactly, and a ring that trails behind on a spring.
 * Over anything with `data-cursor="Label"` the ring grows into a filled disc with that label.
 * Inside a `data-dark` area it switches to paper colour. Only on devices with a precise pointer.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const [label, setLabel] = useState<string | null>(null)
  const [hovering, setHovering] = useState(false)
  const [dark, setDark] = useState(false)
  const [down, setDown] = useState(false)
  const [visible, setVisible] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 350, damping: 32, mass: 0.6 })
  const ry = useSpring(y, { stiffness: 350, damping: 32, mass: 0.6 })

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)")
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add("has-cursor")

    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const el = e.target instanceof Element ? e.target : null
      const target = el?.closest<HTMLElement>("[data-cursor]")
      setLabel(target?.dataset.cursor || null)
      setHovering(Boolean(target || el?.closest("a, button, [role='button'], input, label")))
      setDark(Boolean(el?.closest("[data-dark]")))
    }
    const leave = () => setVisible(false)
    const press = () => setDown(true)
    const release = () => setDown(false)

    window.addEventListener("pointermove", move)
    document.addEventListener("pointerleave", leave)
    window.addEventListener("pointerdown", press)
    window.addEventListener("pointerup", release)
    return () => {
      document.documentElement.classList.remove("has-cursor")
      window.removeEventListener("pointermove", move)
      document.removeEventListener("pointerleave", leave)
      window.removeEventListener("pointerdown", press)
      window.removeEventListener("pointerup", release)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const ink = dark ? "var(--color-paper)" : "var(--color-ink)"
  const size = label ? 92 : hovering ? 56 : 34

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]" style={{ opacity: visible ? 1 : 0 }}>
      <motion.div
        className="absolute top-0 left-0 flex items-center justify-center rounded-full"
        style={{ x: rx, y: ry, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: size,
          height: size,
          backgroundColor: label ? ink : "rgba(0,0,0,0)",
          borderColor: ink,
          borderWidth: label ? 0 : 1.5,
          scale: down ? 0.85 : 1,
        }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        <AnimatePresence>
          {label && (
            <motion.span
              key={label}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              className="font-display text-[12px] font-extrabold uppercase [font-stretch:112%]"
              style={{ color: dark ? "var(--color-ink)" : "var(--color-paper)" }}
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      <motion.div
        className="absolute top-0 left-0 size-1.5 rounded-full"
        style={{ x, y, translateX: "-50%", translateY: "-50%", backgroundColor: ink }}
        animate={{ opacity: label ? 0 : 1 }}
      />
    </div>
  )
}
