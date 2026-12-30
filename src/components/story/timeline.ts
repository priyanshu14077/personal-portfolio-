import { projects } from "@/data/projects"
import { BG } from "./palette"

/**
 * The home page's story, as data. Positions are in clay units; times are in screens of scroll.
 * A person steps out of a laptop, carries a task through a workflow, waits by a desk while the résumé is
 * marked up, walks the belt past every project, rides a lift down the results, and ends beside a blank brief.
 */

/** Where each project's machine stands, and when the camera reaches it. */
export const STATION_GAP = 8
export const FIRST_STATION = 35
const FIRST_STOP = 11.2
const STOP_GAP = 0.95
const HOLD = 0.38
export const stationX = (i: number) => FIRST_STATION + i * STATION_GAP
export const stopAt = (i: number) => FIRST_STOP + i * STOP_GAP

const last = projects.length - 1
export const LINE_END = stationX(last)
/** The printer that turns the line into a receipt. */
export const PRINTER_X = LINE_END + 10
const P = stopAt(last) + HOLD
export const RECEIPT = { from: P + 0.75, to: P + 3.6 }
const E = P + 5
export const TOTAL = E + 0.8

export type CameraKey = {
  t: number
  x: number
  y: number
  /** The width and height the shot must fit. */
  w: number
  h: number
  bg: string
  yaw?: number
  pitch?: number
  /** Fit only the width, so the shot fills wide screens. */
  fill?: boolean
  /** The width to fit on tall screens; 0.72 of `w` if not given. */
  tallW?: number
  /** Camera x on tall screens, when the wide framing leaves room for copy beside the subject. */
  tallX?: number
  /** Camera x on squarer landscape screens (tablets, small laptops), where the copy takes more of the width. */
  squareX?: number
  /** A colour to pass through on the way here, so opposite hues never meet in grey. */
  via?: string
}

const stops: CameraKey[] = projects.flatMap((_, i) => {
  const shot = { x: stationX(i) - 1.6, tallX: stationX(i) - 1.2, squareX: stationX(i) - 2.7, y: -17.5, w: 13.4, h: 9.6, bg: BG.blue, pitch: 0.12 }
  return [
    { ...shot, t: stopAt(i), yaw: 0.16 },
    { ...shot, t: stopAt(i) + HOLD, yaw: 0.06 },
  ]
})

const receiptShot = { x: PRINTER_X - 2.4, tallX: PRINTER_X, w: 13, h: 9, bg: BG.pink }
const endShot = { x: PRINTER_X - 1.4, tallX: PRINTER_X - 2, y: -54.2, w: 15, h: 9.6, bg: BG.red, pitch: 0.2 }

/** How any system I build works, each step with the two lines printed under it on the bench. */
export const WORKFLOW: [string, string, string][] = [
  ["Connect", "Calls, files, chats,", "apps and databases"],
  ["Understand", "AI reads, listens", "and finds context"],
  ["Decide", "Models and rules", "pick the next step"],
  ["Act", "Tools and APIs", "do the work"],
  ["Review", "People approve", "what matters"],
  ["Improve", "Tests and metrics", "shape the next run"],
]
/** Where each step stands on the bench and when the person reaches it. */
export const STEPS = WORKFLOW.map((_, i) => (i - 2.5) * 3.05)
export const stepAt = (i: number) => 3.35 + i * 0.46
/** The feedback loop runs from the last step back to the first. */
export const LOOP = { from: stepAt(5) + 0.15, to: stepAt(5) + 0.55 }
const bench = STEPS.flatMap((x, i) => {
  const shot = { x: 0, tallX: x, y: -17.3, w: 20.4, tallW: 5.1, h: 9.2, bg: BG.night, yaw: 0.05 - i * 0.02, pitch: 0.08 }
  return [{ ...shot, t: stepAt(i) }, { ...shot, t: stepAt(i) + (i === 5 ? 0.6 : 0.2) }]
})

export const CAMERA: CameraKey[] = [
  { t: 0, x: 0, y: 0.45, w: 5.4, h: 3, bg: BG.red, fill: true, tallX: -0.75, tallW: 4.4 },
  { t: 0.45, x: 0, y: 0.45, w: 5.4, h: 3, bg: BG.red, fill: true, tallX: -0.75, tallW: 4.4 },
  { t: 1.5, x: 0, y: 0.2, w: 17, h: 10, bg: BG.red, yaw: 0.22, pitch: 0.1 },
  { t: 2.3, x: 0, y: 0.2, w: 17, h: 10, bg: BG.red, yaw: -0.12, pitch: 0.1 },
  ...bench,
  { t: 6.9, x: 20, y: -17.1, w: 16, h: 10.2, bg: BG.sun, yaw: -0.12, pitch: -0.08, via: BG.pink },
  { t: 7.7, x: 20, y: -17.1, w: 16, h: 10.2, bg: BG.sun, yaw: 0.06, pitch: -0.05 },
  { t: 8.4, x: 18.9, tallX: 20, y: -17.1, w: 7.6, h: 4.3, bg: BG.sun },
  { t: 9.6, x: 18.9, tallX: 20, y: -18.1, w: 7.6, h: 4.3, bg: BG.sun, yaw: 0.05 },
  { t: 10.5, x: 33, y: -17.4, w: 15, h: 9.6, bg: BG.blue, yaw: 0.25, pitch: 0.14, via: BG.pink },
  ...stops,
  { ...receiptShot, t: P + 0.8, y: -19.6, h: 10, yaw: -0.2, pitch: 0.1 },
  { ...receiptShot, t: P + 1.5, y: -24.6, yaw: -0.1 },
  { ...receiptShot, t: P + 3.6, y: -35, yaw: 0.1 },
  { ...endShot, t: E, yaw: 0.16 },
  { ...endShot, t: TOTAL, yaw: -0.1 },
]

export type PersonKey = { t: number; x: number; y: number; z: number; s: number; ry?: number; tallX?: number; tallY?: number }

/** Where the middle of a person of scale `s` is when their feet are on `floor`. */
const stand = (floor: number, s: number) => ({ y: floor + 0.85 * s, s })
const HERO = { x: 1.6, z: 0.5, ...stand(-0.8, 1.2), ry: -0.2, tallX: -0.75, tallY: 3.41 }
const BENCH = { z: 1.2, ...stand(-19.4, 1.55), ry: 0.45 }
const DESK = { x: 25.75, z: 0.85, ...stand(-17.7, 1.6), ry: -0.45 }
const BELT = { z: 1.95, ...stand(-19.95, 1.8), ry: 0.3 }
const LIFT_X = PRINTER_X - 6.2
const END = { x: PRINTER_X - 4.4, z: 0.8, ...stand(-56.7, 2.6) }

/** The person's path. Where x changes they walk; the lift carries them down the results. */
export const PERSON: PersonKey[] = [
  { t: 0, ...HERO },
  { t: 1.75, ...HERO },
  { t: 2.3, x: 2.6, y: 0.9, z: 3.2, s: 1.5, ry: 0 },
  { t: 3.3, x: STEPS[0] - 1.42, ...BENCH },
  ...STEPS.flatMap((x, i) => [
    { t: stepAt(i), x: x - 1.42, ...BENCH },
    { t: stepAt(i) + (i === 5 ? 0.6 : 0.2), x: x - 1.42, ...BENCH },
  ]),
  { t: 6.9, ...DESK },
  { t: 9.6, ...DESK },
  { t: 10.4, x: stationX(0) - 4, ...BELT },
  ...projects.flatMap((_, i) => [
    { t: stopAt(i), x: stationX(i) - 4, ...BELT },
    { t: stopAt(i) + HOLD, x: stationX(i) - 4, ...BELT },
  ]),
  { t: P + 0.7, x: LIFT_X, ...BELT },
  { t: P + 1.5, x: LIFT_X, y: -24.8, z: 1.95, s: 2.2, ry: 0.55 },
  { t: P + 3.6, x: LIFT_X, y: -35.2, z: 1.95, s: 2.2, ry: 0.55 },
  { t: E, ...END, ry: 0.25 },
  { t: TOTAL, ...END, ry: 0.1 },
]
/** When their feet leave the ground on the jump out of the laptop. */
export const JUMP: [number, number] = [1.75, 3.3]
export const LIFT_FROM = P + 0.7
export const BLANK_FROM = P + 3.71
export const END_AT = E

export type Beat = { from: number; to: number; title: string; body?: string; project?: number; hero?: boolean; aside?: boolean; end?: boolean }

export const BEATS: Beat[] = [
  {
    from: -1,
    to: 0.8,
    title: "Priyanshu Kumar Singh, AI engineer",
    body: "I build voice agents, document AI and the platforms around them, in Python and TypeScript.",
    hero: true,
  },
  {
    from: 1.5,
    to: 2.45,
    title: "AI engineer at Fruition Services",
    body: "Voice agents, quoting tools and proposal platforms for clients. Based in New Delhi, working remotely.",
  },
  {
    from: 3.1,
    to: 6.35,
    title: "Map the workflow",
    aside: true,
    body: "Calls, documents, orders: same steps.",
  },
  { from: 6.7, to: 7.9, title: "Scope and spec", body: "Define the problem, write the spec, agree on what done means." },
  { from: 8.25, to: 9.75, title: "Experience", body: "Four teams since April 2025: Fruition, Proploy, Dunne and Emtech." },
  {
    from: 10.05,
    to: 11,
    title: "Build and ship",
    body: `${projects.length} projects across AI agents, RAG, document AI, voice and full-stack platforms.`,
  },
  ...projects.map((p, i) => ({ from: stopAt(i) - 0.22, to: stopAt(i) + HOLD + 0.24, title: p.title, project: i })),
  { from: P + 0.7, to: P + 3.75, title: "Measure results", body: "Speed, accuracy, uptime and delivery." },
  { from: E - 0.2, to: TOTAL + 1, title: "Start a project", end: true },
]

/** The six chapters in the bar at the top of the screen; `at` is where its button lands. */
export const CHAPTERS = [
  { name: "Profile", from: 0, at: 0 },
  { name: "Discover", from: 2.8, at: 3.4 },
  { name: "Scope", from: 6.5, at: 7.4 },
  { name: "Build", from: 9.9, at: stopAt(0) + 0.1 },
  { name: "Results", from: P + 0.5, at: P + 1.9 },
  { name: "Contact", from: E - 0.6, at: TOTAL },
]

export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (k: number) => k * k * (3 - 2 * k)

/** The two keys around `t` and how far between them it is, eased. */
export function between<K extends { t: number }>(keys: K[], t: number): [K, K, number] {
  let i = 0
  while (i < keys.length - 2 && t >= keys[i + 1].t) i++
  const [a, b] = [keys[i], keys[i + 1]]
  return [a, b, smooth(clamp((t - a.t) / (b.t - a.t)))]
}
