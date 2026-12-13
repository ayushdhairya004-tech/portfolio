import { MotionConfig } from "motion/react"

import { Cursor } from "@/components/cursor"
import { CursorTrail } from "@/components/cursor-trail"
import { Hero } from "@/components/hero"
import { About } from "@/components/sections/about"
import { Contact } from "@/components/sections/contact"
import { NameBand } from "@/components/sections/name-band"
import { Showreel } from "@/components/sections/showreel"
import { Work } from "@/components/sections/work"
import { SiteHeader } from "@/components/site-header"
import { SmoothScroll } from "@/components/smooth-scroll"
import { Toaster } from "@/components/ui/sonner"

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <SiteHeader />
        <main id="top" className="paper">
          <Hero />
          <Showreel />
          <Work />
          <About />
          <NameBand />
        </main>
        <Contact />
        <CursorTrail />
        <Cursor />
        <Toaster position="bottom-center" />
      </SmoothScroll>
    </MotionConfig>
  )
}
