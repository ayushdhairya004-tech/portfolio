import type { SVGProps } from "react"

// The three printed marks from the poster: a starburst, a sparkle and a club.

const burst = (() => {
  const pts: string[] = []
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? 12 : 4.6
    const a = (Math.PI / 8) * i - Math.PI / 2
    pts.push(`${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(" ")
})()

export function Burst(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <polygon points={burst} fill="currentColor" />
    </svg>
  )
}

export function Sparkle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M12 0C12.6 7.4 15.4 10.9 24 12 15.4 13.1 12.6 16.6 12 24 11.4 16.6 8.6 13.1 0 12 8.6 10.9 11.4 7.4 12 0Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function Club(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <g fill="currentColor">
        <circle cx="12" cy="6.4" r="5.2" />
        <circle cx="6" cy="13.6" r="5.2" />
        <circle cx="18" cy="13.6" r="5.2" />
        <path d="M10.6 12h2.8l1.6 11.5H9z" />
      </g>
    </svg>
  )
}
