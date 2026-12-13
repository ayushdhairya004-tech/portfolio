import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"
import { useEffect, type ReactNode } from "react"

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/** Glide the page to a scroll position (instant when smooth scrolling is off). */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.6 })
  else window.scrollTo({ top: y, behavior: "smooth" })
}

/** Inertia scrolling (Lenis), kept in step with GSAP's ScrollTrigger. Off for reduced motion. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const instance = new Lenis({ lerp: 0.1, anchors: { offset: 0 } })
    lenis = instance
    instance.on("scroll", ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      lenis = null
    }
  }, [])

  return <>{children}</>
}
