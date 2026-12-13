// Site content. Edit here; every section reads from this file.
// Anything marked PLACEHOLDER is sample content to replace with your own.

export type Project = {
  slug: string
  title: string
  type: string
  year: number
  role: string
  runtime: string
  /** Poster frame shown before the video plays. */
  poster: string
  /** A file in public/videos, or a YouTube or Vimeo link. */
  video: string
  /** "portrait" for 9:16 reels, "landscape" for wide pieces. */
  format: "portrait" | "landscape"
  /** Which chapter of the work wall it sits in: one of `categories` below. */
  category: string
  /** Disc tilt on the work wall, in degrees. */
  tilt: number
}

export const site = {
  name: "Dhairya",
  roles: ["Video Editor", "Motion Graphics Designer"],
  location: "Hyderabad, India",
  timeZone: "Asia/Kolkata",
  year: "2026",
  wordmark: "PORTFOLIO",
  portraitAt: 5,
  portrait: {
    src: "/images/dhairya-portrait-ink.png",
    alt: "Illustrated portrait of Dhairya",
    width: 576,
    height: 720,
  },

  nav: [
    { label: "Reel", href: "#reel" },
    { label: "Work", href: "#work" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ],

  // Cut automatically from your clips. Swap `video` for your own reel when you have one.
  showreel: {
    title: "Showreel 2026",
    runtime: "0:18",
    poster: "/images/showreel-poster.jpg",
    video: "/videos/showreel.mp4",
  },

  // Chapters of the work wall, in order.
  categories: ["Brands and events", "Fashion", "Talking heads and explainers"],

  // Your videos. Titles, types and roles are first guesses from the footage: correct them here.
  projects: [
    {
      slug: "coastal-drip",
      title: "Coastal Drip",
      type: "Cafe launch reel",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:24",
      poster: "/images/work/01.jpg",
      video: "/videos/01.mp4",
      format: "portrait",
      category: "Brands and events",
      tilt: -3,
    },
    {
      slug: "baba-bakery",
      title: "Baba Bakery",
      type: "Brand story",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "1:20",
      poster: "/images/work/branding-baba-bakery.jpg",
      video: "/videos/branding-baba-bakery.mp4",
      format: "portrait",
      category: "Brands and events",
      tilt: 3,
    },
    {
      slug: "branding-05",
      title: "Branding 05",
      type: "Product reel",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "1:00",
      poster: "/images/work/branding-5.jpg",
      video: "/videos/branding-5.mp4",
      format: "portrait",
      category: "Brands and events",
      tilt: 2.5,
    },
    {
      slug: "event-recap",
      title: "Event Recap",
      type: "Event reel",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:27",
      poster: "/images/work/timeline-1.jpg",
      video: "/videos/timeline-1.mp4",
      format: "portrait",
      category: "Brands and events",
      tilt: -2,
    },
    {
      slug: "absolute-x-sakhi",
      title: "Absolute x Sakhi",
      type: "Fashion show film",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:26",
      poster: "/images/work/absolute-x-sakhi.jpg",
      video: "/videos/absolute-x-sakhi.mp4",
      format: "landscape",
      category: "Fashion",
      tilt: 2,
    },
    {
      slug: "saree-01",
      title: "Saree Story 01",
      type: "Saree campaign",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:35",
      poster: "/images/work/saree-01.jpg",
      video: "/videos/saree-01.mp4",
      format: "portrait",
      category: "Fashion",
      tilt: -1.5,
    },
    {
      slug: "saree-02",
      title: "Saree Story 02",
      type: "Saree campaign",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:37",
      poster: "/images/work/saree-02.jpg",
      video: "/videos/saree-02.mp4",
      format: "portrait",
      category: "Fashion",
      tilt: -2,
    },
    {
      slug: "saree-03",
      title: "Saree Story 03",
      type: "Saree campaign",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:37",
      poster: "/images/work/saree-03.jpg",
      video: "/videos/saree-03.mp4",
      format: "portrait",
      category: "Fashion",
      tilt: 2,
    },
    {
      slug: "consistent",
      title: "Be Consistent",
      type: "Talking-head reel",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:52",
      poster: "/images/work/002.jpg",
      video: "/videos/002.mp4",
      format: "portrait",
      category: "Talking heads and explainers",
      tilt: -2.5,
    },
    {
      slug: "decode-01",
      title: "Decode 01",
      type: "Motion explainer",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:45",
      poster: "/images/work/decode-01.jpg",
      video: "/videos/decode-01.mp4",
      format: "landscape",
      category: "Talking heads and explainers",
      tilt: 1.5,
    },
    {
      slug: "mam",
      title: "MAM",
      type: "Marketing reel",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:49",
      poster: "/images/work/mam.jpg",
      video: "/videos/mam.mp4",
      format: "portrait",
      category: "Talking heads and explainers",
      tilt: -1,
    },
    {
      slug: "marketing-doc-01",
      title: "Marketing Doc 01",
      type: "Talking-head reel",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:57",
      poster: "/images/work/marketing-doc-1.jpg",
      video: "/videos/marketing-doc-1.mp4",
      format: "portrait",
      category: "Talking heads and explainers",
      tilt: -2.5,
    },
    {
      slug: "most-marketing",
      title: "Most Marketing",
      type: "Talking-head reel",
      year: 2026,
      role: "Edit and motion graphics",
      runtime: "0:48",
      poster: "/images/work/003.jpg",
      video: "/videos/003.mp4",
      format: "portrait",
      category: "Talking heads and explainers",
      tilt: 1.5,
    },
  ] satisfies Project[],

  about: {
    photo: "/images/about-ink.png",
    greeting: "Hi, I'm Dhairya.",
    bio: [
      "I'm a video editor and motion graphics designer with 2 years of experience, mostly working on marketing content for different brands. I work across video editing, motion graphics, AI videos, and graphic design.",
      "I also take care of creative direction, from planning the concept and pre-production to editing and final post-production. I like exploring different styles and adapting my approach to what each brand needs.",
    ],
  },

  // Your tools. `code` is the two letters on the tile.
  tools: [
    { code: "Pr", name: "Premiere Pro" },
    { code: "Ae", name: "After Effects" },
    { code: "Dr", name: "DaVinci Resolve" },
    { code: "Ca", name: "Canva" },
  ],
  crafts: ["Video editing", "Motion graphics", "AI videos", "Graphic design", "Creative direction"],

  contact: {
    email: "ayushdhairya004@gmail.com",
  },
} as const
