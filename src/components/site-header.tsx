import { motion, useMotionValueEvent, useScroll } from "motion/react"
import { useState } from "react"

import { Burst } from "@/components/glyphs"
import { site } from "@/data/site"

/** Slim fixed header. Slides away while scrolling down, comes back on scroll up. */
export function SiteHeader() {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > prev && y > 240)
  })

  return (
    <motion.header
      initial={{ y: "-100%" }}
      animate={{ y: hidden ? "-100%" : 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: hidden ? 0 : 0.1 }}
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-[4vw] py-4 font-display text-ink"
    >
      <a href="#top" className="group flex items-center gap-2 text-[15px] font-black uppercase [font-stretch:125%]">
        <Burst className="size-4 transition-transform duration-500 group-hover:rotate-180" />
        {site.name}
      </a>
      <nav aria-label="Main" className="flex items-center gap-1 rounded-full border border-ink/10 bg-paper/75 p-1 backdrop-blur-md">
        {site.nav.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={
              item.href === "#contact"
                ? "rounded-full bg-ink px-4 py-2 text-[13px] font-bold text-paper uppercase [font-stretch:112%]"
                : "hidden rounded-full px-3.5 py-2 text-[13px] font-bold uppercase transition-colors [font-stretch:112%] hover:bg-ink/8 md:block"
            }
          >
            {item.label}
          </a>
        ))}
      </nav>
    </motion.header>
  )
}
