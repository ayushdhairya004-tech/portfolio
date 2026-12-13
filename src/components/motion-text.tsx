import { motion } from "motion/react"
import type { ElementType, ReactNode } from "react"

import { cn } from "@/lib/utils"

export const ease = [0.22, 1, 0.36, 1] as const

/**
 * Slides a line up from behind a mask when it scrolls into view (or on load with `immediate`).
 * The mask itself watches the viewport: the hidden inner line is clipped, so it can't.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  immediate = false,
}: {
  children: ReactNode
  delay?: number
  className?: string
  immediate?: boolean
}) {
  const trigger = immediate
    ? { animate: "show" }
    : { whileInView: "show", viewport: { once: true, margin: "-8% 0px" } }
  return (
    <motion.span initial="hidden" {...trigger} className={cn("inline-block overflow-hidden align-bottom", className)}>
      <motion.span
        className="inline-block"
        variants={{ hidden: { y: "105%" }, show: { y: 0, transition: { delay, duration: 0.8, ease } } }}
      >
        {children}
      </motion.span>
    </motion.span>
  )
}

/** A big heading whose letters rise one after another as it scrolls into view. */
export function SplitHeading({
  text,
  as: Tag = "h2",
  className,
  delay = 0,
  stagger = 0.035,
}: {
  text: string
  as?: ElementType
  className?: string
  delay?: number
  stagger?: number
}) {
  return (
    <Tag className={cn("font-display font-black uppercase [font-stretch:125%]", className)} aria-label={text}>
      {text.split(" ").map((word, w, words) => (
        <span key={w} aria-hidden="true">
          <span className="inline-block whitespace-nowrap">
            {word.split("").map((ch, i) => (
              <Reveal key={i} delay={delay + (words.slice(0, w).join("").length + i) * stagger} className="pb-[0.04em]">
                {ch}
              </Reveal>
            ))}
          </span>
          {w < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  )
}

/** Fades and lifts a block into view. */
export function FadeUp({
  children,
  delay = 0,
  className,
  y = 24,
}: {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ delay, duration: 0.8, ease }}
    >
      {children}
    </motion.div>
  )
}
