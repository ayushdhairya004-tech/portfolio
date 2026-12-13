import { Copy } from "lucide-react"
import { toast } from "sonner"

import { Burst } from "@/components/glyphs"
import { FadeUp, SplitHeading } from "@/components/motion-text"
import { tornClip } from "@/components/torn"
import { site } from "@/data/site"

const clip = tornClip({ top: true, bottom: false, depth: 2.2, seed: 23 })

/** Black, torn-topped closing sheet: the ask, the email and a giant name. */
export function Contact() {
  const c = site.contact

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.email)
      toast("Email copied", { description: c.email })
    } catch {
      toast("Couldn't copy. The address is " + c.email)
    }
  }

  return (
    <footer
      id="contact"
      data-dark
      aria-labelledby="contact-title"
      className="relative mt-[-3vw] overflow-hidden bg-ink px-[4vw] pt-[clamp(5rem,9vw,8rem)] text-paper"
      style={{ clipPath: clip }}
    >
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-10">
          <SplitHeading
            text="Let's make it move"
            as="h2"
            className="max-w-[12ch] text-[clamp(3rem,8vw,8rem)] leading-[0.82] tracking-[-0.03em]"
          />
          <span id="contact-title" className="sr-only">
            Contact
          </span>

          <FadeUp className="flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${c.email}`}
              data-cursor="Write"
              className="group relative font-display text-[min(4.4vw,3.4rem)] leading-none md:text-[clamp(1.4rem,3.6vw,3.4rem)] font-black [font-stretch:112%]"
            >
              {c.email}
              <span className="absolute -bottom-2 left-0 h-[3px] w-full origin-left scale-x-0 bg-signal transition-transform duration-500 ease-out group-hover:scale-x-100" />
            </a>
            <button
              type="button"
              onClick={copy}
              className="flex items-center gap-2 rounded-full border-[1.5px] border-paper/40 px-4 py-2.5 text-sm font-bold transition-colors hover:bg-paper hover:text-ink"
            >
              <Copy aria-hidden="true" className="size-4" /> Copy email
            </button>
          </FadeUp>

        </div>
      </div>

      {/* Giant name */}
      <div aria-hidden="true" className="mt-[clamp(3rem,6vw,5rem)] -mb-[1.5vw] select-none">
        <SplitHeading
          text={site.name}
          as="p"
          stagger={0.05}
          className="text-center text-[14.6vw] leading-[0.8] tracking-[-0.04em] text-paper"
        />
      </div>
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-paper/20 py-5 text-[13px] text-paper/70">
        <span className="flex items-center gap-2">
          <Burst aria-hidden="true" className="size-3.5" /> © {site.year} {site.name}
        </span>
        <a href="#top" className="font-bold text-paper hover:underline">
          Back to top
        </a>
      </div>
    </footer>
  )
}
