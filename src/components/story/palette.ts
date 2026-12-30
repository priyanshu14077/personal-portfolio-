/** Every colour in the story and the page below it: one petrol family with a single warm accent. */
export const C = {
  ink: "#1b2a2f",
  paper: "#f2f4f1",
  red: "#d4764e",
  sun: "#d8c4a4",
  blue: "#41717b",
  pink: "#c4b2a4",
  sky: "#c3d4d5",
  grey: "#aebab8",
  wood: "#8d7a68",
  teal: "#6b9a92",
  violet: "#526d7c",
  orange: "#8db0ae",
}
/** The backdrops, in story order: stage, bench, desk, line and results. */
export const BG = { red: "#24505a", night: "#1f363f", sun: "#ccd6d2", blue: "#668f97", pink: "#b5c9c8" }

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** Lightens (above 0) or darkens (below 0) a colour, from -1 to 1. */
export const tone = (hex: string, by: number) =>
  `#${channels(hex).map((v) => Math.round(v + ((by > 0 ? 255 : 0) - v) * Math.abs(by)).toString(16).padStart(2, "0")).join("")}`
/** The readable text colour on `hex`. */
export const on = (hex: string) => {
  const [r, g, b] = channels(hex)
  return r * 0.3 + g * 0.59 + b * 0.11 > 125 ? C.ink : C.paper
}

/** The same colours for the stylesheet. */
export const cssColors = {
  "--ink": C.ink,
  "--paper": C.paper,
  "--muted": tone(C.ink, 0.28),
  "--accent": C.red,
  "--accent-soft": tone(C.red, 0.35),
  "--track": C.grey,
  "--deep": BG.red,
  "--light": tone(BG.sun, 0.45),
  "--mid": BG.sun,
  "--soft": BG.pink,
} as React.CSSProperties
