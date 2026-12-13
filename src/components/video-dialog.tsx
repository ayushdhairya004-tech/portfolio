import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { lazy, Suspense, useEffect, useState } from "react"

import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"

const ReactPlayer = lazy(() => import("react-player"))

export type VideoItem = {
  title: string
  subtitle: string
  /** A file in public/videos, or a YouTube or Vimeo link. */
  video: string
  poster: string
  format?: "portrait" | "landscape"
}

/**
 * Full-size player in a dialog, shaped to the video: tall for reels, wide for everything else.
 * With more than one item, arrows (and the arrow keys) step through the list.
 */
export function VideoDialog({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: VideoItem[]
  index: number | null
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const item = index === null ? null : items[index]
  const many = items.length > 1
  const [dir, setDir] = useState(1)

  const go = (step: number) => {
    if (index === null) return
    setDir(step)
    onIndex((index + step + items.length) % items.length)
  }

  useEffect(() => {
    if (index === null || !many) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1)
      if (e.key === "ArrowLeft") go(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  const portrait = item?.format === "portrait"
  const arrow =
    "grid size-12 shrink-0 place-items-center rounded-full bg-paper text-ink shadow-lg transition-transform hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"

  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        data-dark
        className={`max-w-none gap-0 overflow-visible border-0 bg-transparent p-0 text-paper shadow-none sm:max-w-none ${
          portrait ? "w-[min(calc(72dvh*9/16),86vw)]" : "w-[min(1100px,84vw)] max-sm:w-[94vw]"
        }`}
      >
        {item && (
          <>
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div
                key={index}
                custom={dir}
                initial={{ opacity: 0, x: dir * 60, rotate: dir * 2 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={{ opacity: 0, x: dir * -60, rotate: dir * -2 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-md bg-ink"
              >
                <div className={`relative w-full bg-black ${portrait ? "aspect-[9/16]" : "aspect-video"}`}>
                  {item.video.startsWith("/") ? (
                    <video
                      src={item.video}
                      poster={item.poster}
                      controls
                      autoPlay
                      playsInline
                      className="absolute inset-0 size-full object-contain"
                    />
                  ) : item.video ? (
                    <Suspense fallback={null}>
                      <ReactPlayer src={item.video} controls playing width="100%" height="100%" />
                    </Suspense>
                  ) : (
                    <img src={item.poster} alt="" className="absolute inset-0 size-full object-cover opacity-60" />
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Close: a big paper button outside the video's corner, hard to miss */}
            <DialogClose asChild>
              <motion.button
                type="button"
                aria-label="Close video"
                initial={{ opacity: 0, scale: 0.4, rotate: -90 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                whileHover={{ scale: 1.12, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 320, damping: 18 }}
                className="absolute z-10 grid size-14 place-items-center rounded-full bg-signal text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.7)] ring-4 ring-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper max-sm:right-0 max-sm:bottom-full max-sm:mb-3 max-sm:size-12 sm:top-0 sm:left-full sm:ml-4"
              >
                <X className="size-7 max-sm:size-6" strokeWidth={2.75} aria-hidden="true" />
              </motion.button>
            </DialogClose>

            {/* Kept for screen readers; the page shows no titles */}
            <DialogTitle className="sr-only">{item.title}</DialogTitle>
            <DialogDescription className="sr-only">{item.subtitle}</DialogDescription>

            {many && (
              <>
                <button type="button" aria-label="Previous video" onClick={() => go(-1)} className={`${arrow} absolute max-sm:top-full max-sm:left-0 max-sm:mt-3 sm:top-1/2 sm:right-full sm:mr-4 sm:-translate-y-1/2`}>
                  <ChevronLeft className="size-6" aria-hidden="true" />
                </button>
                <button type="button" aria-label="Next video" onClick={() => go(1)} className={`${arrow} absolute max-sm:top-full max-sm:right-0 max-sm:mt-3 sm:top-1/2 sm:left-full sm:ml-4 sm:-translate-y-1/2`}>
                  <ChevronRight className="size-6" aria-hidden="true" />
                </button>
                <p className="absolute top-full left-1/2 mt-3 -translate-x-1/2 font-display max-sm:mt-6 text-sm font-extrabold tabular-nums text-paper [font-stretch:112%]">
                  {String((index ?? 0) + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                </p>
              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
