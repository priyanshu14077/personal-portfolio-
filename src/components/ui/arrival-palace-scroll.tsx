import { useCallback, useEffect, useId, useRef, type ComponentType } from "react"
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion"
import { ArrowRight } from "lucide-react"

/* Arrival Palace Scroll, adapted: a film whose playhead is the scroll position.

   The film does not play. Scrolling moves the camera and stopping leaves it
   where it is, so a line of type can be tied to a moment in the picture and
   stay tied to it on a slow phone. The scroll is eased before it reaches the
   video (an eighth of the gap per 60th of a second), seeks are asked for in
   whole frames and only once the previous one has landed, and the same eased
   number drives the type, the dusk veil and the arrow in the button.

   The film is encoded for scrubbing (a full picture every quarter second).
   After the drive the picture hands over to the page: the near black of the
   sections below rises into it, then the summary and the three featured
   pieces of work arrive in reading order.

   All copy, the film and the stills come in through props. */

export type DriveIcon = ComponentType<{ strokeWidth?: number; "aria-hidden"?: boolean }>

export type ArrivalContent = {
  film: { large: string; small: string; poster: string; label: string; seconds: number }
  /** Scroll progress against film seconds: flat where a line is read, steep where the camera travels. */
  travel: readonly (readonly [number, number])[]
  nav: { brand: string; number: string; place: string; action: { label: string; href: string } }
  opening: { kicker: string; title: string }
  note: { number: string; text: string }
  statement: readonly [string, string, string]
  brand: { number: string; text: string }
  close: { kicker: string; title: string; ring: string; ctaLabel: string; ctaHref: string }
  house: {
    kicker: string
    title: { before: string; accent: string }
    text: string
    facts: { title: string; value: string; Icon: DriveIcon }[]
  }
  stay: { kicker: string; title: { before: string; accent: string }; cta: { label: string; href: string } }
  rooms: { image: string; alt: string; Icon: DriveIcon; art: string; title: string; text: string; href?: string }[]
}

type Beat = { enter: readonly [number, number]; exit: readonly [number, number] }

const SHOWN = [-1, -0.5] as const
const NEVER = [2, 2] as const

const BEATS = {
  nav: { enter: SHOWN, exit: NEVER },
  kicker: { enter: SHOWN, exit: [0.16, 0.205] },
  title: { enter: SHOWN, exit: [0.168, 0.22] },
  noteNumber: { enter: [0.315, 0.345], exit: [0.405, 0.45] },
  noteText: { enter: [0.322, 0.355], exit: [0.41, 0.458] },
  row1: { enter: [0.545, 0.57], exit: [0.71, 0.748] },
  row2: { enter: [0.57, 0.595], exit: [0.71, 0.748] },
  row3: { enter: [0.595, 0.62], exit: [0.71, 0.748] },
  brand: { enter: [0.55, 0.575], exit: [0.71, 0.748] },
  kicker2: { enter: [0.845, 0.87], exit: NEVER },
  title2: { enter: [0.852, 0.885], exit: NEVER },
  cta: { enter: [0.875, 0.905], exit: NEVER },
} satisfies Record<string, Beat>

type Name = keyof typeof BEATS

const FRAME_RATE = 24
const ZOOM = 0.055
const HUB = 4

const DUSK: (Beat & { coverage: number })[] = [
  { enter: [0.0, 0.0], exit: [0.18, 0.24], coverage: 0.42 },
  { enter: [0.29, 0.33], exit: [0.44, 0.49], coverage: 0.4 },
  { enter: [0.53, 0.57], exit: [0.71, 0.76], coverage: 0.32 },
  { enter: [0.8, 0.87], exit: NEVER, coverage: 0.42 },
]

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const arrive = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3))
const walk = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const driveOn = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * (1.6 - 0.6 * t))

/** A monotone cubic through the travel points: speed changes without corners and never runs backwards. */
function makeFilmTime(travel: readonly (readonly [number, number])[]) {
  const n = travel.length
  const d: number[] = []
  for (let i = 0; i < n - 1; i += 1) d.push((travel[i + 1][1] - travel[i][1]) / (travel[i + 1][0] - travel[i][0]))
  const m = new Array<number>(n)
  m[0] = d[0]
  m[n - 1] = d[n - 2]
  for (let i = 1; i < n - 1; i += 1) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2
  for (let i = 0; i < n - 1; i += 1) {
    const a = m[i] / d[i]
    const b = m[i + 1] / d[i]
    const q = a * a + b * b
    if (q > 9) {
      const t = 3 / Math.sqrt(q)
      m[i] = t * a * d[i]
      m[i + 1] = t * b * d[i]
    }
  }
  const end = travel[n - 1][0]
  const halt = travel[n - 1][1]
  return {
    end,
    halt,
    at(p: number) {
      if (p >= end) return halt
      let i = 0
      while (i < n - 2 && p > travel[i + 1][0]) i += 1
      const [x0, y0] = travel[i]
      const [x1, y1] = travel[i + 1]
      const h = x1 - x0
      const t = Math.min(1, Math.max(0, (p - x0) / h))
      const t2 = t * t
      const t3 = t2 * t
      return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m[i + 1]
    },
  }
}

const STILE = `
.arrival-palace-scroll {
  --aps-grotesk: var(--font-sans);
  --aps-display: var(--font-display);
  --aps-mono: var(--font-mono);
  --aps-elfenbein: #efebe2;
  --aps-gold: #d6a84e;
  --aps-nacht: #000;
  --aps-base: #070a12;
  --aps-base-high: #111a2b;
  --aps-text-soft: rgba(239, 235, 226, 0.64);
  position: relative;
  width: 100%;
  background: var(--aps-base);
  color: var(--aps-elfenbein);
  font-family: var(--aps-grotesk);
  isolation: isolate;
}
.arrival-palace-scroll *, .arrival-palace-scroll *::before, .arrival-palace-scroll *::after { box-sizing: border-box; }
.arrival-palace-scroll .aps-segment { position: relative; height: 700svh; background: var(--aps-base); isolation: isolate; }
.arrival-palace-scroll .aps-frame { position: sticky; top: 0; z-index: 1; width: 100%; height: 100svh; overflow: hidden; }
.arrival-palace-scroll .aps-film {
  position: absolute; inset: 0; display: block; width: 100%; height: 100%;
  object-fit: cover; transform-origin: 50% 52%; pointer-events: none; user-select: none;
}
.arrival-palace-scroll .aps-veil {
  position: absolute; inset: 0; pointer-events: none;
  background:
    linear-gradient(to bottom, rgba(7, 10, 18,.55) 0%, rgba(7, 10, 18,.3) 12%, rgba(7, 10, 18,0) 36%),
    linear-gradient(to top, rgba(7, 10, 18,.75) 0%, rgba(7, 10, 18,.4) 18%, rgba(7, 10, 18,0) 46%),
    linear-gradient(to right, rgba(7, 10, 18,.6) 0%, rgba(7, 10, 18,.3) 20%, rgba(7, 10, 18,0) 50%);
}
.arrival-palace-scroll .aps-dusk { position: absolute; inset: 0; background: var(--aps-nacht); opacity: 0; pointer-events: none; }
.arrival-palace-scroll .aps-grain-track { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
.arrival-palace-scroll .aps-grain { position: sticky; top: 0; width: 100%; height: 100vh; height: 100lvh; background-repeat: repeat; image-rendering: pixelated; }
.arrival-palace-scroll .aps-outro {
  position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; height: 56svh; pointer-events: none;
  background: linear-gradient(to bottom, rgba(7, 10, 18,0) 0%, rgba(7, 10, 18,.1) 23%, rgba(7, 10, 18,.38) 41%, rgba(7, 10, 18,.62) 53%, rgba(7, 10, 18,.9) 70%, rgba(7, 10, 18,.99) 88%, #070a12 94%, #070a12 100%);
}
.arrival-palace-scroll .aps-outro::after { content: ""; position: absolute; left: 0; right: 0; top: 100%; height: 4px; background: var(--aps-base); }

.arrival-palace-scroll .aps-nav {
  position: absolute; top: 0; left: 0; right: 0; z-index: 9;
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 18px;
  padding: 120px 2.2vw 0; font-family: var(--aps-mono); font-size: 11px; letter-spacing: .2em; text-transform: uppercase;
  color: rgba(239, 235, 226,.72);
}
.arrival-palace-scroll .aps-nav a { color: inherit; text-decoration: none; transition: color .45s ease; }
.arrival-palace-scroll .aps-nav a:hover, .arrival-palace-scroll .aps-nav a:focus-visible { color: var(--aps-elfenbein); }
.arrival-palace-scroll .aps-nav-brand { color: var(--aps-elfenbein); }
.arrival-palace-scroll .aps-nav-brand i { font-style: normal; margin-left: 1em; color: rgba(239, 235, 226,.42); }
.arrival-palace-scroll .aps-nav-place { text-align: center; }
.arrival-palace-scroll .aps-nav-menue { justify-self: end; pointer-events: auto; }

.arrival-palace-scroll .aps-stage { position: absolute; inset: 0; z-index: 6; pointer-events: none; }
.arrival-palace-scroll .aps-stage > * { position: absolute; }
.arrival-palace-scroll .aps-kicker { margin: 0; font-family: var(--aps-mono); font-size: 11px; letter-spacing: .2em; text-transform: uppercase; color: rgba(239, 235, 226,.75); }
.arrival-palace-scroll .aps-title {
  margin: .42em 0 0; font-family: var(--aps-display); font-weight: 500;
  font-size: clamp(52px, 8vw, 124px); max-width: 9ch; line-height: .94; letter-spacing: -.05em; color: var(--aps-elfenbein);
}
.arrival-palace-scroll .aps-opening { left: 2.2vw; right: 6vw; top: 33svh; }
.arrival-palace-scroll .aps-note { left: 6vw; right: 6vw; bottom: 12svh; text-align: center; }
.arrival-palace-scroll .aps-note-number { margin: 0; font-family: var(--aps-mono); font-size: 11px; letter-spacing: .2em; text-transform: uppercase; color: var(--aps-gold); }
.arrival-palace-scroll .aps-note-text {
  max-width: 26ch; margin: 14px auto 0; font-family: var(--aps-display); font-size: clamp(22px, 2.1vw, 32px);
  line-height: 1.22; letter-spacing: -.03em; color: var(--aps-elfenbein); text-wrap: balance;
}
.arrival-palace-scroll .aps-statement {
  left: 2.2vw; right: 6vw; top: 26svh; max-width: 17ch; margin: 0; font-family: var(--aps-display); font-weight: 500;
  font-size: clamp(40px, 6vw, 94px); line-height: 1.02; letter-spacing: -.05em; color: var(--aps-elfenbein);
}
.arrival-palace-scroll .aps-statement span { display: block; }
.arrival-palace-scroll .aps-brand {
  right: 2.2vw; top: calc(26svh + .9em); margin: 0; font-family: var(--aps-mono); font-size: 11px; letter-spacing: .2em;
  text-transform: uppercase; text-align: right; color: rgba(239, 235, 226,.62);
}
.arrival-palace-scroll .aps-brand b { font-weight: 500; color: var(--aps-gold); }
.arrival-palace-scroll .aps-target { left: 6vw; right: 6vw; top: 23svh; text-align: center; }
.arrival-palace-scroll .aps-target .aps-title { max-width: none; text-wrap: balance; }

.arrival-palace-scroll .aps-cta-wrap { display: flex; justify-content: center; margin-top: 42px; pointer-events: auto; }
.arrival-palace-scroll .aps-cta {
  position: relative; display: grid; place-items: center; width: 132px; height: 132px; padding: 0;
  border: 1px solid rgba(239, 235, 226,.4); border-radius: 50%; background: transparent; color: var(--aps-elfenbein);
  text-decoration: none; cursor: pointer; transition: border-color .5s ease, background-color .5s ease;
}
.arrival-palace-scroll .aps-cta:hover, .arrival-palace-scroll .aps-cta:focus-visible { border-color: rgba(239, 235, 226,.85); background-color: rgba(239, 235, 226,.07); }
.arrival-palace-scroll .aps-ring { position: absolute; inset: 0; animation: aps-dreht 34s linear infinite; }
.arrival-palace-scroll .aps-ring svg { display: block; width: 100%; height: 100%; }
.arrival-palace-scroll .aps-ring text { font-family: var(--aps-mono); font-size: 8.6px; letter-spacing: .02em; fill: rgba(239, 235, 226,.7); }
.arrival-palace-scroll .aps-arrow { display: grid; place-items: center; }
.arrival-palace-scroll .aps-arrow svg { width: 19px; height: 19px; }
@keyframes aps-dreht { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.arrival-palace-scroll [data-aps] { opacity: 0; }
.arrival-palace-scroll .aps-rein { display: inline-block; animation: aps-rein 1.2s cubic-bezier(.22,1,.36,1) .45s both; }
@keyframes aps-rein { from { opacity: 0; transform: translate3d(0,14px,0); } to { opacity: 1; transform: none; } }

.arrival-palace-scroll .aps-house { padding: clamp(104px, 11vw, 168px) 6vw clamp(136px, 15vw, 232px); text-align: center; }
.arrival-palace-scroll .aps-label { display: block; margin: 0; font-family: var(--aps-mono); font-size: 11px; letter-spacing: .2em; text-transform: uppercase; color: var(--aps-gold); }
.arrival-palace-scroll .aps-house-title {
  max-width: 16ch; margin: 30px auto 0; font-family: var(--aps-display); font-weight: 500; font-size: clamp(40px, 5.2vw, 80px);
  line-height: 1; letter-spacing: -.05em; color: var(--aps-elfenbein); text-wrap: balance;
}
.arrival-palace-scroll .aps-accent { color: var(--aps-gold); }
.arrival-palace-scroll .aps-house-text { max-width: 36rem; margin: 40px auto 0; font-size: clamp(16px, 1.2vw, 18px); line-height: 1.75; color: var(--aps-text-soft); }
.arrival-palace-scroll .aps-facts { display: flex; flex-wrap: wrap; justify-content: center; gap: 40px clamp(48px, 8vw, 128px); margin: clamp(64px, 7vw, 104px) 0 0; }
.arrival-palace-scroll .aps-facts dd { margin: 0; }
.arrival-palace-scroll .aps-fact-title {
  display: flex; align-items: center; justify-content: center; gap: 9px; font-family: var(--aps-mono); font-size: 11px;
  letter-spacing: .2em; text-transform: uppercase; color: var(--aps-gold);
}
.arrival-palace-scroll .aps-fact-title svg { width: 15px; height: 15px; flex: none; }
.arrival-palace-scroll .aps-fact-value { display: block; margin-top: 14px; font-family: var(--aps-display); font-size: clamp(24px, 2vw, 30px); line-height: 1.2; letter-spacing: -.03em; color: var(--aps-elfenbein); }

.arrival-palace-scroll .aps-rooms { padding: 0 2.2vw clamp(136px, 15vw, 224px); }
.arrival-palace-scroll .aps-rooms-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 36px 48px; }
.arrival-palace-scroll .aps-rooms-title {
  max-width: 17ch; margin: 24px 0 0; font-family: var(--aps-display); font-weight: 500; font-size: clamp(34px, 3.7vw, 56px);
  line-height: 1.04; letter-spacing: -.05em; color: var(--aps-elfenbein); text-wrap: balance;
}
.arrival-palace-scroll .aps-full {
  display: inline-flex; align-items: center; gap: 10px; height: 50px; padding: 0 20px 0 22px; border-radius: 2px;
  background: var(--aps-gold); color: var(--aps-base); font-size: 14px; font-weight: 600; text-decoration: none; transition: background-color .35s ease;
}
.arrival-palace-scroll .aps-full:hover, .arrival-palace-scroll .aps-full:focus-visible { background: #d6a84e; }
.arrival-palace-scroll .aps-full svg { width: 16px; height: 16px; transition: transform .35s cubic-bezier(.2,.7,.2,1); }
.arrival-palace-scroll .aps-full:hover svg { transform: translateX(3px); }
.arrival-palace-scroll .aps-raster { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: clamp(28px, 3.3vw, 52px); margin: clamp(64px, 7.4vw, 112px) 0 0; padding: 0; list-style: none; }
.arrival-palace-scroll .aps-room a { color: inherit; text-decoration: none; }
.arrival-palace-scroll .aps-room-image { position: relative; aspect-ratio: 16 / 10; overflow: hidden; border-radius: 4px; background: var(--aps-base-high); }
.arrival-palace-scroll .aps-room-image img { position: absolute; left: 0; top: -10%; display: block; width: 100%; height: 120%; object-fit: cover; transition: scale 1s cubic-bezier(.16,1,.3,1); }
.arrival-palace-scroll .aps-room a:hover .aps-room-image img { scale: 1.04; }
.arrival-palace-scroll .aps-room-art { display: flex; align-items: center; gap: 10px; margin-top: 30px; font-family: var(--aps-mono); font-size: 11px; letter-spacing: .2em; text-transform: uppercase; color: var(--aps-gold); }
.arrival-palace-scroll .aps-room-art svg { width: 16px; height: 16px; flex: none; }
.arrival-palace-scroll .aps-room-title { margin: 16px 0 0; font-family: var(--aps-display); font-weight: 500; font-size: clamp(26px, 2.2vw, 34px); line-height: 1.1; letter-spacing: -.04em; color: var(--aps-elfenbein); }
.arrival-palace-scroll .aps-room-text { max-width: 40ch; margin: 14px 0 0; font-size: 15px; line-height: 1.7; color: var(--aps-text-soft); }

@media (max-width: 820px) {
  .arrival-palace-scroll .aps-segment { height: 490svh; }
  .arrival-palace-scroll .aps-outro { height: 46svh; }
  .arrival-palace-scroll .aps-nav { grid-template-columns: 1fr auto; padding: 96px 5vw 0; letter-spacing: .14em; }
  .arrival-palace-scroll .aps-nav-place { display: none; }
  .arrival-palace-scroll .aps-opening { left: 5vw; right: 5vw; top: 50svh; }
  .arrival-palace-scroll .aps-title { font-size: clamp(42px, 13vw, 76px); }
  .arrival-palace-scroll .aps-note { left: 5vw; right: 5vw; bottom: 13svh; }
  .arrival-palace-scroll .aps-note-text { font-size: 22px; }
  .arrival-palace-scroll .aps-statement { left: 5vw; right: 5vw; top: 42svh; max-width: none; font-size: clamp(36px, 11.5vw, 68px); }
  .arrival-palace-scroll .aps-brand { left: 5vw; right: auto; top: calc(42svh - 30px); text-align: left; }
  .arrival-palace-scroll .aps-target { left: 5vw; right: 5vw; top: 32svh; }
  .arrival-palace-scroll .aps-facts { flex-direction: column; gap: 34px; margin-top: 56px; }
  .arrival-palace-scroll .aps-cta { width: 108px; height: 108px; }
  .arrival-palace-scroll .aps-house, .arrival-palace-scroll .aps-rooms { padding-left: 5vw; padding-right: 5vw; }
  .arrival-palace-scroll .aps-raster { grid-template-columns: 1fr; gap: 72px; }
}

@media (prefers-reduced-motion: reduce) {
  .arrival-palace-scroll .aps-segment { height: 100svh; }
  .arrival-palace-scroll .aps-outro { height: 9svh; }
  .arrival-palace-scroll .aps-dusk { opacity: .22; }
  .arrival-palace-scroll [data-aps] { opacity: 1; }
  .arrival-palace-scroll .aps-ring, .arrival-palace-scroll .aps-rein { animation: none; }
  .arrival-palace-scroll .aps-stage { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; padding: 12svh 6vw 14svh; }
  .arrival-palace-scroll .aps-title { font-size: clamp(42px, 6.2vw, 88px); }
  .arrival-palace-scroll .aps-stage > * { position: static; max-width: 22ch; text-align: left; }
  .arrival-palace-scroll .aps-statement, .arrival-palace-scroll .aps-brand, .arrival-palace-scroll .aps-target-word { display: none; }
  .arrival-palace-scroll .aps-note { margin-top: 26px; max-width: 34ch; }
  .arrival-palace-scroll .aps-note-text { margin-left: 0; }
  .arrival-palace-scroll .aps-cta-wrap { justify-content: flex-start; margin-top: 34px; }
  .arrival-palace-scroll .aps-room-image img { top: 0; height: 100%; }
}
`

const SOFT = [0.22, 1, 0.36, 1] as const
const LEVEL: Variants = {
  exit: { opacity: 0, y: 18 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.9, ease: SOFT } },
}
const sequence = (calm: boolean, lag = 0) =>
  calm
    ? {}
    : {
        initial: "exit",
        whileInView: "enter",
        viewport: { once: true, margin: "0px 0px -12% 0px" },
        variants: { exit: {}, enter: { transition: { staggerChildren: 0.14, delayChildren: lag } } },
      }

const GRAIN = { bright: 0.034, dark: 0.056, tile: 256 }
const grainTile = () => {
  const c = document.createElement("canvas")
  c.width = GRAIN.tile
  c.height = GRAIN.tile
  const ctx = c.getContext("2d")
  if (!ctx) return null
  const image = ctx.createImageData(GRAIN.tile, GRAIN.tile)
  const d = image.data
  for (let i = 0; i < d.length; i += 4) {
    const bright = Math.random() < 0.5
    const value = bright ? 255 : 0
    d[i] = value
    d[i + 1] = value
    d[i + 2] = value
    d[i + 3] = Math.round(Math.random() * (bright ? GRAIN.bright : GRAIN.dark) * 255)
  }
  ctx.putImageData(image, 0, 0)
  return c.toDataURL("image/png")
}

function Row({ title }: { title: { before: string; accent: string } }) {
  return (
    <>
      {title.before}
      <span className="aps-accent">{title.accent}</span>
    </>
  )
}

function RoomImage({ image, alt, calm }: { image: string; alt: string; calm: boolean }) {
  const windowPane = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: windowPane, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"])
  return (
    <motion.div ref={windowPane} className="aps-room-image" variants={calm ? undefined : LEVEL}>
      <motion.img src={image} alt={alt} width={960} height={600} loading="lazy" decoding="async" draggable={false} style={calm ? undefined : { y }} />
    </motion.div>
  )
}

export function ArrivalPalaceScroll({ content, id }: { content: ArrivalContent; id?: string }) {
  const c = content
  const reduce = useReducedMotion()
  const calm = !!reduce
  const level = calm ? undefined : LEVEL
  const segment = useRef<HTMLDivElement>(null)
  const frameBox = useRef<HTMLDivElement>(null)
  const film = useRef<HTMLVideoElement>(null)
  const cta = useRef<HTMLAnchorElement>(null)
  const arrow = useRef<HTMLSpanElement>(null)
  const blende = useRef<HTMLDivElement>(null)
  const grain = useRef<HTMLDivElement>(null)
  const parts = useRef<Partial<Record<Name, HTMLElement | null>>>({})
  const lane = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const travel = c.travel

  const hold = useCallback(
    (name: Name) => (el: HTMLElement | null) => {
      parts.current[name] = el
    },
    [],
  )

  useEffect(() => {
    const el = grain.current
    if (!el) return
    const tile = grainTile()
    if (!tile) return
    const side = GRAIN.tile / (window.devicePixelRatio || 1)
    el.style.backgroundImage = `url(${tile})`
    el.style.backgroundSize = `${side}px ${side}px`
  }, [])

  useEffect(() => {
    if (calm) return
    const el = segment.current
    const image = frameBox.current
    if (!el || !image) return
    const v = film.current
    const curve = makeFilmTime(travel)

    // Wake the decoder at once: phones do not fetch a video nobody has asked to play.
    let kicked = false
    const wake = () => {
      if (kicked || !v) return
      v.muted = true
      v.defaultMuted = true
      v.setAttribute("muted", "")
      const run = v.play()
      if (!run) return
      run
        .then(() => {
          kicked = true
          v.pause()
        })
        .catch(() => {})
    }
    wake()
    window.addEventListener("touchend", wake, { passive: true })
    window.addEventListener("pointerup", wake, { passive: true })

    const pointer = { x: 0, y: 0, shown: false }
    const remember = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.shown = true
    }
    const forget = () => {
      pointer.shown = false
    }
    window.addEventListener("pointermove", remember, { passive: true })
    window.addEventListener("pointerleave", forget)

    // Styles are only written when they change.
    const last = new WeakMap<HTMLElement, Record<string, string>>()
    const write = (target: HTMLElement, property: string, value: string) => {
      let prev = last.get(target)
      if (!prev) last.set(target, (prev = {}))
      if (prev[property] === value) return
      prev[property] = value
      target.style.setProperty(property, value)
    }

    const set = (name: Name, p: number, rise = 18) => {
      const target = parts.current[name]
      if (!target) return
      const t = BEATS[name]
      const enter = arrive(clamp((p - t.enter[0]) / (t.enter[1] - t.enter[0])))
      const exit = walk(clamp((p - t.exit[0]) / (t.exit[1] - t.exit[0])))
      const visibility = enter * (1 - exit)
      const blur = (1 - enter) * 3 + exit * 1.5
      write(target, "opacity", visibility.toFixed(3))
      write(target, "transform", `translate3d(0, ${((1 - enter) * rise - exit * 8).toFixed(2)}px, 0)`)
      write(target, "filter", blur < 0.01 ? "none" : `blur(${blur.toFixed(2)}px)`)
      write(target, "visibility", visibility < 0.002 ? "hidden" : "visible")
    }

    let frame = 0
    let running = false
    let first = true
    let actual = 0
    let angle = 0
    let lastZoom = ""
    let zoomActual = 0
    let lastTime = 0
    const beat = (current: number) => {
      if (!running) return
      frame = requestAnimationFrame(beat)
      const dt = lastTime ? Math.min(64, current - lastTime) : 16.7
      lastTime = current
      const follow = 1 - Math.pow(1 - 0.12, dt / 16.7)

      const high = image.clientHeight
      const r = el.getBoundingClientRect()
      if (r.bottom < -high * 0.3 || r.top > window.innerHeight * 1.3) return
      const ctaRect = cta.current?.getBoundingClientRect()

      const range = Math.max(1, r.height - high)
      const goal = clamp(-r.top / range)
      if (first) {
        actual = goal
        first = false
      }
      actual += (goal - actual) * follow
      if (Math.abs(goal - actual) < 0.0004) actual = goal
      const p = actual

      const time = curve.at(p)
      const imageTime = Math.min((Math.floor(time * FRAME_RATE) + 0.5) / FRAME_RATE, curve.halt)

      if (v) {
        if (v.readyState >= 1 && !v.seeking && Math.abs(v.currentTime - imageTime) > 0.03) v.currentTime = imageTime
        const zoomTarget = clamp((-r.top - curve.end * range) / ((1 - curve.end) * range + high))
        zoomActual += (zoomTarget - zoomActual) * follow
        if (Math.abs(zoomTarget - zoomActual) < 0.0004) zoomActual = zoomTarget
        const z = driveOn(zoomActual)
        const size = `translate3d(0, ${(-HUB * z).toFixed(2)}px, 0) scale(${(1 + ZOOM * z).toFixed(4)})`
        if (size !== lastZoom) {
          v.style.transform = size
          lastZoom = size
        }
      }

      set("nav", p, 10)
      set("kicker", p, 14)
      set("title", p, 22)
      set("noteNumber", p, 12)
      set("noteText", p, 16)
      set("row1", p, 20)
      set("row2", p, 20)
      set("row3", p, 20)
      set("brand", p, 10)
      set("kicker2", p, 14)
      set("title2", p, 20)
      set("cta", p, 18)

      const dark = blende.current
      if (dark) {
        let coverage = 0
        for (const d of DUSK) {
          const enter = d.enter[1] <= d.enter[0] ? 1 : walk(clamp((p - d.enter[0]) / (d.enter[1] - d.enter[0])))
          const exit = walk(clamp((p - d.exit[0]) / (d.exit[1] - d.exit[0])))
          coverage = Math.max(coverage, enter * (1 - exit) * d.coverage)
        }
        write(dark, "opacity", coverage.toFixed(3))
      }

      // The arrow in the button turns towards the pointer once it is near.
      const arrowEl = arrow.current
      if (arrowEl && ctaRect && ctaRect.width > 0) {
        let target = 0
        if (pointer.shown) {
          const dx = pointer.x - (ctaRect.left + ctaRect.width / 2)
          const dy = pointer.y - (ctaRect.top + ctaRect.height / 2)
          const near = 1 - clamp((Math.hypot(dx, dy) - ctaRect.width / 2) / 340)
          target = near > 0 ? ((Math.atan2(dy, dx) * 180) / Math.PI) * near : 0
        }
        let turn = target - angle
        while (turn > 180) turn -= 360
        while (turn < -180) turn += 360
        angle += turn * 0.1
        write(arrowEl, "transform", `rotate(${angle.toFixed(2)}deg)`)
      }
    }
    const start = () => {
      if (running) return
      running = true
      frame = requestAnimationFrame(beat)
    }
    const pause = () => {
      running = false
      cancelAnimationFrame(frame)
    }
    const awake = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? start() : pause()), { rootMargin: "35% 0px" })
    awake.observe(el)

    return () => {
      awake.disconnect()
      pause()
      window.removeEventListener("pointermove", remember)
      window.removeEventListener("pointerleave", forget)
      window.removeEventListener("touchend", wake)
      window.removeEventListener("pointerup", wake)
    }
  }, [calm, travel])

  return (
    <section id={id} className="arrival-palace-scroll">
      <style>{STILE}</style>

      <div className="aps-segment" ref={segment}>
        <div className="aps-frame" ref={frameBox}>
          <video
            ref={film}
            className="aps-film"
            poster={c.film.poster}
            preload={calm ? "none" : "auto"}
            muted
            playsInline
            disablePictureInPicture
            aria-label={c.film.label}
          >
            <source src={c.film.large} type="video/mp4" media="(min-width: 1000px)" />
            <source src={c.film.small} type="video/mp4" />
          </video>

          <div className="aps-veil" aria-hidden />
          <div className="aps-dusk" ref={blende} aria-hidden />

          <nav className="aps-nav" data-aps ref={hold("nav")}>
            <span className="aps-nav-brand">
              {c.nav.brand}
              <i>{c.nav.number}</i>
            </span>
            <span className="aps-nav-place">{c.nav.place}</span>
            <a className="aps-nav-menue" href={c.nav.action.href}>
              {c.nav.action.label}
            </a>
          </nav>

          <div className="aps-stage">
            <div className="aps-opening">
              <p className="aps-kicker" data-aps ref={hold("kicker")}>
                <span className="aps-rein">{c.opening.kicker}</span>
              </p>
              <h2 className="aps-title" data-aps ref={hold("title")}>
                <span className="aps-rein">{c.opening.title}</span>
              </h2>
            </div>

            <div className="aps-note">
              <p className="aps-note-number" data-aps ref={hold("noteNumber")}>
                {c.note.number}
              </p>
              <p className="aps-note-text" data-aps ref={hold("noteText")}>
                {c.note.text}
              </p>
            </div>

            <p className="aps-statement">
              {c.statement.map((row, i) => (
                <span key={row} data-aps ref={hold(i === 0 ? "row1" : i === 1 ? "row2" : "row3")}>
                  {row}
                </span>
              ))}
            </p>

            <p className="aps-brand" data-aps ref={hold("brand")}>
              <b>{c.brand.number}</b> / {c.brand.text}
            </p>

            <div className="aps-target">
              <div className="aps-target-word">
                <p className="aps-kicker" data-aps ref={hold("kicker2")}>
                  {c.close.kicker}
                </p>
                <h2 className="aps-title" data-aps ref={hold("title2")}>
                  {c.close.title}
                </h2>
              </div>
              <div className="aps-cta-wrap" data-aps ref={hold("cta")}>
                <a className="aps-cta" ref={cta} href={c.close.ctaHref} aria-label={c.close.ctaLabel}>
                  <span className="aps-ring" aria-hidden>
                    <svg viewBox="0 0 132 132">
                      <defs>
                        <path id={`aps-lane-${lane}`} d="M 66,14 a 52,52 0 1,1 -0.1,0" fill="none" />
                      </defs>
                      <text>
                        <textPath href={`#aps-lane-${lane}`} startOffset="0" textLength="326.7" lengthAdjust="spacing">
                          {c.close.ring}
                        </textPath>
                      </text>
                    </svg>
                  </span>
                  <span className="aps-arrow" ref={arrow} aria-hidden>
                    <ArrowRight strokeWidth={1.5} />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="aps-outro" aria-hidden />
      </div>

      <div className="aps-house">
        <motion.div {...sequence(calm)}>
          <motion.p className="aps-label" variants={level}>
            {c.house.kicker}
          </motion.p>
          <motion.h2 className="aps-house-title" variants={level}>
            <Row title={c.house.title} />
          </motion.h2>
          <motion.p className="aps-house-text" variants={level}>
            {c.house.text}
          </motion.p>
          <motion.dl className="aps-facts" variants={level}>
            {c.house.facts.map((f) => (
              <div key={f.title}>
                <dt className="aps-fact-title">
                  <f.Icon strokeWidth={1.25} aria-hidden />
                  {f.title}
                </dt>
                <dd className="aps-fact-value">{f.value}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>
      </div>

      <div className="aps-rooms">
        <motion.div className="aps-rooms-head" {...sequence(calm)}>
          <div>
            <motion.p className="aps-label" variants={level}>
              {c.stay.kicker}
            </motion.p>
            <motion.h3 className="aps-rooms-title" variants={level}>
              <Row title={c.stay.title} />
            </motion.h3>
          </div>
          <motion.div variants={level}>
            <a className="aps-full" href={c.stay.cta.href}>
              {c.stay.cta.label}
              <ArrowRight strokeWidth={1.5} aria-hidden />
            </a>
          </motion.div>
        </motion.div>

        <ul className="aps-raster">
          {c.rooms.map((room, i) => {
            const body = (
              <>
                <RoomImage image={room.image} alt={room.alt} calm={calm} />
                <motion.p className="aps-room-art" variants={level}>
                  <room.Icon strokeWidth={1.25} aria-hidden />
                  {room.art}
                </motion.p>
                <motion.h4 className="aps-room-title" variants={level}>
                  {room.title}
                </motion.h4>
                <motion.p className="aps-room-text" variants={level}>
                  {room.text}
                </motion.p>
              </>
            )
            return (
              <motion.li key={room.title} className="aps-room" {...sequence(calm, i * 0.14)}>
                {room.href ? <a href={room.href}>{body}</a> : body}
              </motion.li>
            )
          })}
        </ul>
      </div>

      <div className="aps-grain-track" aria-hidden>
        <div className="aps-grain" ref={grain} />
      </div>
    </section>
  )
}

export default ArrivalPalaceScroll
