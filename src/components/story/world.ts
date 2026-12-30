import * as T from "three"

import { projects } from "@/data/projects"
import { certificates, resume, resumeProjects } from "@/data/resume"
import { createClay, disposeTree, type Clay } from "./clay"
import { buildMachine } from "./machines"
import { BG, C, tone } from "./palette"
import { loadPerson } from "./person"
import {
  between, BLANK_FROM, CAMERA, clamp, END_AT, JUMP, LIFT_FROM, LINE_END, LOOP, mix, PERSON, PRINTER_X, RECEIPT, stationX, stepAt, STEPS, stopAt, WORKFLOW, type CameraKey,
} from "./timeline"

const SANS = '"Instrument Sans", sans-serif'
const HAND = '"Patrick Hand", cursive'
const FOV = 28

/** The figures on the receipt, all from the December 2026 résumés. */
const RESULTS = [
  ["1.1 s", "average voice reply", "Fruition, outbound phone agent", C.red],
  ["11 s", "to compare software", "Proploy, 13-tool agent, median", C.blue],
  ["535/536", "fields read correctly", "Veridoc, 34 synthetic documents", C.red],
  ["99.9%", "store uptime", "Dunne, as the only engineer", C.blue],
  ["~140", "pull requests merged", "Proploy, as primary reviewer", C.red],
]

function wrap(g: CanvasRenderingContext2D, s: string, x: number, y: number, width: number, lead: number) {
  let line = ""
  for (const word of s.split(" ")) {
    if (line && g.measureText(`${line} ${word}`).width > width) {
      g.fillText(line, x, y)
      y += lead
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  g.fillText(line, x, y)
  return y + lead
}

/** The résumé on the desk: name in clay letters, the rest printed from data/resume.ts. */
function buildResume(k: Clay, parent: T.Object3D) {
  const g = k.group(parent)
  k.box(g, 1.3, 1.7, 0.09, k.clay(C.paper, true), 0, 0, 0, 0.045)
  k.text(g, resume.name, 0.1, C.ink, -0.56, 0.72, 0.04, { depth: 0.02, left: true, fit: 1.12 })
  // Drawn at twice the layout size on big screens, where the camera comes in close.
  const sharp = innerWidth > 700 ? 2 : 1.4
  const map = k.texture(1300 * sharp, 1700 * sharp, (q) => {
    q.scale(sharp, sharp)
    const x = 90
    const font = (weight: number, size: number, color: string) => {
      q.font = `${weight} ${size}px ${SANS}`
      q.fillStyle = color
    }
    const heading = (s: string, y: number) => {
      font(600, 32, C.red)
      q.fillText(s, x, y)
      q.fillRect(x, y + 14, 1120, 3)
      return y + 62
    }
    font(600, 40, C.ink)
    q.fillText("AI Engineer", x, 270)
    font(500, 28, tone(C.ink, 0.28))
    q.fillText(`${resume.location} · ${resume.email}`, x, 314)
    q.fillText("linkedin.com/in/priyanshu-kumar-singh14 · github.com/priyanshu14077", x, 352)

    let y = heading("Experience", 424)
    for (const r of [...resume.route].reverse()) {
      font(600, 34, C.ink)
      q.fillText(r.org, x, y)
      const after = x + q.measureText(r.org).width + 16
      font(500, 26, tone(C.ink, 0.28))
      q.fillText(r.title, after, y)
      q.textAlign = "right"
      q.fillText(r.year, 1210, y)
      q.textAlign = "left"
      font(400, 26, C.ink)
      y = wrap(q, r.text, x, y + 38, 1120, 33) + 22
    }
    y = heading("Projects", y + 16)
    for (const [name, what] of resumeProjects) {
      font(600, 28, C.ink)
      q.fillText(name, x, y)
      font(400, 26, C.ink)
      q.fillText(what, x + 190, y)
      y += 40
    }
    y = heading("Skills", y + 18)
    font(500, 26, C.ink)
    y = wrap(q, resume.about.skills.join("  ·  "), x, y, 1120, 36)
    y = heading("Education", y + 18)
    font(500, 26, C.ink)
    q.fillText(resume.about.facts.find((f) => f.label === "Education")?.value ?? "", x, y)
    y = heading("Certifications", y + 54)
    font(500, 26, C.ink)
    wrap(q, certificates.map((c) => c.name).join("  ·  "), x, y, 1120, 36)
  })
  k.print(g, 1.3, 1.7, map, 0, 0, 0.0475)
  return g
}

function buildPaper(k: Clay, parent: T.Object3D, color: string, title: string) {
  const g = k.group(parent)
  k.box(g, 1.3, 1.7, 0.09, k.clay(color, true), 0, 0, 0, 0.045)
  const map = k.texture(520, 680, (q) => {
    q.fillStyle = C.ink
    q.font = `600 62px ${SANS}`
    q.fillText(title, 50, 110, 420)
    q.fillStyle = "rgba(43,45,66,.28)"
    ;[320, 420, 380, 400, 240].forEach((w, i) => q.fillRect(50, 180 + i * 62, w, 20))
    q.fillRect(50, 540, 150, 20)
    q.fillRect(280, 540, 190, 20)
  })
  k.print(g, 1.3, 1.7, map, 0, 0, 0.0475)
  return g
}

export type StoryWorld = {
  /** Draws the story at `t` screens and returns the background colour. */
  render: (t: number, width: number, height: number) => string
  setQuality: (pixelRatio: number) => void
  dispose: () => void
}

/** Builds the whole clay set. `onChange` fires when a screenshot arrives and the scene needs redrawing. */
export async function createWorld(canvas: HTMLCanvasElement, onChange: () => void): Promise<StoryWorld> {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  const [person] = await Promise.all([loadPerson(), document.fonts.load(`600 40px ${SANS}`), document.fonts.load(`40px ${HAND}`)])
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.localClippingEnabled = true

  const k = createClay()
  const scene = new T.Scene()
  const world = k.group(scene)

  // 1. Profile: a name and a person on a laptop, on a stage.
  {
    const g = k.group(world)
    for (const m of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const o = k.cyl(g, 0.52, 26, i % 2 ? tone(BG.red, 0.06) : tone(BG.red, 0.16), m * (4.5 + i * 0.82), 8.4, -2.1 + (i % 2) * 0.28 + i * 0.1, 0.46)
        o.rotation.z = m * 0.012 * (8 - i)
      }
    for (let i = 0; i < 16; i++) k.cyl(g, 0.55, 26, i % 2 ? tone(BG.red, -0.22) : tone(BG.red, -0.12), -6.2 + i * 0.83, 8.6, -3.2)
    k.box(g, 34, 1.7, 7, C.wood, 0, -5.05, 0, 0.3)
    for (let i = 0; i < 14; i++) k.box(g, 0.07, 1.5, 0.1, tone(C.wood, -0.15), -13 + i * 2, -5.05, 3.5, 0.03)
    k.box(g, 6.2, 3.9, 0.45, C.ink, 0, 0.4, 0, 0.3)
    k.box(g, 5.5, 3.2, 0.12, C.sky, 0, 0.45, 0.22, 0.05)
    k.box(g, 7, 0.5, 3.2, k.clay(tone(C.blue, -0.08)), 0, -1.75, 1.4, 0.22).rotation.x = 0.12
    for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) k.box(g, 0.44, 0.16, 0.44, C.paper, -2.45 + i * 0.54, -1.42 - r * 0.07, 0.75 + r * 0.58, 0.08)
    const prop = k.box(g, 0.32, 4.4, 0.32, C.wood, 3, -1.9, -1.1, 0.1)
    prop.rotation.set(0.24, 0, 0.1)
    k.box(g, 5.2, 0.5, 2.6, k.clay(C.pink), 0, -2.6, 1, 0.2)
    k.cyl(g, 0.5, 1.8, C.pink, 0, -3.4, 0.8)
    const [first, ...rest] = resume.name.split(" ")
    k.text(g, first, 0.46, C.ink, -2.45, 1.28, 0.28, { left: true, depth: 0.14, fit: 2.9 })
    k.text(g, rest.join(" "), 0.46, C.blue, -2.45, 0.72, 0.28, { left: true, depth: 0.14, fit: 2.9 })
    k.text(g, "AI engineer", 0.27, C.red, -2.45, 0.2, 0.28, { left: true, fit: 2.9 })
    k.box(g, 8, 0.95, 0.3, k.clay(C.paper), 0, -5.1, 3.65, 0.14)
    k.text(g, resume.name, 0.42, C.ink, 0, -5.1, 3.8, { depth: 0.08, fit: 7.3 })
    for (const m of [-1, 1]) {
      const s = k.group(g, m * 4.1, 4.3, 1.2)
      s.rotation.z = m * -0.65
      k.cyl(s, 0.75, 1.3, C.ink, 0, 0, 0, 0.42)
      k.ball(s, 0.5, tone(C.sun, 0.45), 0, -0.6)
      k.cyl(s, 0.09, 8, C.ink, 0, 4.4)
    }
  }

  // 2. Discover: the six steps every system shares, on one bench, with a loop back to the start.
  const bench = k.group(world, 0, -19.4)
  const lamps: T.Mesh[] = []
  const ticks: T.Mesh[] = []
  const bars: T.Mesh[] = []
  const cogs: T.Group[] = []
  let approved: T.Group, choice: T.Mesh, loop: T.Mesh, arrow: T.Mesh
  {
    const g = bench
    k.box(g, 26, 2.4, 3.4, tone(BG.night, 0.12), 0, -1.2, 0, 0.3)
    const at = STEPS.map((x) => k.group(g, x))
    WORKFLOW.forEach(([name, ...lines], i) => {
      const s = at[i]
      k.text(s, name, 0.32, C.paper, 0, -0.56, 1.68, { depth: 0.07, fit: 2.75 })
      const map = k.texture(870, 230, (q) => {
        q.fillStyle = C.paper
        q.font = `500 68px ${SANS}`
        q.textAlign = "center"
        lines.forEach((l, j) => q.fillText(l, 435, 74 + j * 84, 860))
      })
      k.print(s, 2.9, 0.77, map, 0, -1.28, 1.71)
      if (i < 5) k.cyl(s, 0.15, 3.05, C.sun, 1.52, 0.4, -0.3).rotation.z = Math.PI / 2
      k.disc(s, 0.16, 0.12, tone(C.blue, -0.08), 0, -0.02, 1.62)
      lamps.push(k.ball(s, 0.18, k.clay(C.sun, true), 0, -0.02, 1.68))
    })

    // Connect: a file, a database and a chat.
    const doc = buildPaper(k, at[0], C.paper, "Files")
    doc.position.set(0.55, 1.5, -0.3)
    doc.scale.setScalar(1.25)
    for (let i = 0; i < 3; i++) k.cyl(at[0], 0.56, 0.4, k.clay(C.teal, true), -0.6, 0.22 + i * 0.47, 0.35)
    k.box(at[0], 1.3, 0.78, 0.35, C.pink, -0.75, 2.1, 0.5, 0.17)
    k.cyl(at[0], 0.02, 0.4, k.clay(C.pink, true), -0.85, 1.63, 0.5, 0.17)
    for (const m of [-1, 0, 1]) k.ball(at[0], 0.09, C.paper, -0.75 + m * 0.3, 2.1, 0.68)

    // Understand: a lens on a box.
    k.box(at[1], 2.2, 2.4, 1.4, C.blue, 0, 1.22, 0, 0.35)
    k.disc(at[1], 0.7, 0.3, C.ink, 0, 1.3, 0.75)
    k.ring(at[1], 0.72, 0.13, C.paper, 0, 1.3, 0.9)
    k.ball(at[1], 0.44, k.clay(C.sky, true), 0, 1.3, 0.7)

    // Decide: a question with two ways out; one lights up.
    k.tube(at[2], [[0, 1.9], [-0.35, 1.3], [-0.68, 0.5]], 0.09, C.paper)
    k.tube(at[2], [[0, 1.9], [0.35, 1.3], [0.68, 0.5]], 0.09, C.paper)
    k.box(at[2], 1.15, 1.15, 0.5, k.clay(C.red, true), 0, 1.95, 0.1, 0.18).rotation.z = Math.PI / 4
    k.text(at[2], "?", 0.62, C.paper, 0, 1.95, 0.36, { depth: 0.08 })
    for (const m of [-1, 1]) k.box(at[2], 0.95, 0.75, 0.6, k.clay(tone(C.violet, 0.25), true), m * 0.68, 0.39, 0.1, 0.2)
    choice = k.box(at[2], 1, 0.8, 0.64, k.clay(C.sun, true), 0.68, 0.4, 0.1, 0.2)

    // Act: meshed gears.
    k.box(at[3], 2.3, 0.4, 1.1, C.wood, 0, 0.2, 0, 0.14)
    cogs.push(k.gear(at[3], 0.68, C.teal, -0.3, 1.25, 0.1), k.gear(at[3], 0.42, C.red, 0.62, 2.1, 0.1))

    // Review: a checklist and a person's stamp.
    k.box(at[4], 2.3, 2.75, 0.35, C.wood, 0, 1.38, 0, 0.2)
    k.box(at[4], 1.95, 2.35, 0.12, k.clay(C.paper, true), 0, 1.34, 0.2, 0.05)
    for (let i = 0; i < 4; i++) {
      const [x, y] = [-0.65, 2.15 - i * 0.5]
      k.box(at[4], 1.05, 0.1, 0.06, C.grey, x + 0.85, y, 0.29, 0.03)
      k.disc(at[4], 0.14, 0.05, tone(C.grey, 0.4), x, y, 0.27)
      ticks.push(k.tube(at[4], [[x - 0.1, y + 0.01], [x - 0.02, y - 0.08], [x + 0.15, y + 0.14]], 0.04, C.teal, 0.34))
    }
    approved = k.group(at[4], 0, 0.72, 0.36)
    approved.rotation.z = 0.14
    k.box(approved, 2.2, 0.62, 0.14, C.teal, 0, 0, 0, 0.12)
    k.text(approved, "Approved", 0.28, C.paper, 0, 0, 0.08, { depth: 0.05, fit: 1.9 })

    // Improve: results that climb.
    for (let i = 0; i < 4; i++) {
      const h = 0.7 + i * 0.55
      const b = k.box(at[5], 0.46, h, 0.6, k.clay([C.sky, C.pink, C.sun, C.teal][i], true), -0.84 + i * 0.56, 0, 0, 0.12)
      b.geometry.translate(0, h / 2, 0)
      bars.push(b)
    }

    // The loop: what the last step learns goes back to the first.
    const [a, z] = [STEPS[5], STEPS[0]]
    loop = k.tube(g, [[a, 2.6], [a - 0.5, 3.25], [a - 1.6, 3.45], [0, 3.5], [z + 1.6, 3.45], [z + 0.5, 3.25], [z, 2.85]], 0.08, C.sun, -0.9)
    arrow = k.cyl(g, 0.02, 0.5, C.sun, z, 2.72, -0.9, 0.24)
  }
  // What the person carries from step to step.
  const file = buildPaper(k, person.hold, tone(C.sun, 0.35), "Task")
  file.scale.setScalar(0.24)

  // 3. Scope: a desk seen from above.
  const marks: T.Mesh<T.TubeGeometry>[] = []
  const desk = k.group(world, 20, -17)
  let pencil: T.Group
  {
    const g = desk
    k.box(g, 15.2, 14, 0.4, tone(BG.sun, 0.35), 0, 0, -0.55, 0.3)
    k.box(g, 6.3, 7.9, 0.3, C.wood, 0, -0.1, -0.1, 0.3)
    k.box(g, 2.5, 0.7, 0.5, k.clay(tone(C.violet, 0.25)), 0, 3.65, 0.2, 0.2)
    k.disc(g, 0.2, 0.3, C.ink, 0, 3.7, 0.5)
    const notes: [number, number, number, string[], string][] = [
      [-5.8, 1.3, 0.12, ["4 teams", "since 2025"], C.pink],
      [-5.7, -2, -0.08, ["New Delhi,", "India"], "#ffffff"],
    ]
    for (const [x, y, r, lines, c] of notes) {
      const n = k.group(g, x, y, -0.1)
      n.rotation.z = r
      k.box(n, 2.7, 2.3, 0.22, c, 0, 0, 0, 0.09)
      const map = k.texture(512, 436, (q) => {
        q.fillStyle = C.ink
        q.font = `92px ${HAND}`
        q.textAlign = "center"
        lines.forEach((l, i) => q.fillText(l, 256, 200 + i * 100))
      })
      k.print(n, 2.7, 2.3, map, 0, 0, 0.115)
    }
    k.disc(g, 1.35, 1.1, C.blue, 5.4, -2.6, 0.2)
    k.disc(g, 1.08, 0.1, "#4a2413", 5.4, -2.6, 0.75)
    k.ring(g, 1.2, 0.17, C.blue, 5.4, -2.6, 0.76)
    k.ring(g, 0.5, 0.17, C.blue, 6.7, -2.2, 0.3)
    k.box(g, 2.6, 0.3, 1.9, C.wood, 5.75, -0.85, 0.6, 0.1)
    const sheet = buildResume(k, g)
    sheet.position.set(0, -0.2, 0.42)
    sheet.scale.setScalar(4)
    // A print pixel (px, py) on it lands at (px * 0.004 - 2.6, 3.2 - py * 0.004) here.
    const lines: [number, number][][] = [
      [[-2.34, 1.24], [-2.3, 1.42], [-1.7, 1.47], [-1.02, 1.36], [-1.0, 1.2], [-1.6, 1.13], [-2.2, 1.14], [-2.38, 1.28]],
      [[-2.24, 0.71], [-1.98, 0.73], [-1.72, 0.7]],
      [[-2.48, 0.28], [-2.4, 0.18], [-2.27, 0.42]],
    ]
    for (const l of lines) marks.push(k.tube(g, l, 0.022, C.red, 0.64) as T.Mesh<T.TubeGeometry>)
    pencil = k.group(g)
    const s = k.group(pencil)
    s.rotation.set(0.45, 0, -1.15)
    s.scale.setScalar(0.62)
    k.cyl(s, 0.2, 3.4, C.blue, 0, 2.5)
    k.cyl(s, 0.02, 0.8, "#f3cfa0", 0, 0.4, 0, 0.2)
    k.cyl(s, 0.21, 0.3, C.sky, 0, 4.3)
    k.ball(s, 0.21, C.pink, 0, 4.5)
  }

  // 4. Build: one machine per project along the belt.
  const line = k.group(world)
  const gears: T.Group[] = []
  const start = stationX(0) - 6
  const length = LINE_END + 5 - start
  k.box(line, length, 0.6, 4.2, k.clay(C.ink), start + length / 2, -20.25, 0.9, 0.28)
  const count = Math.floor(length / 0.95)
  const roller = new T.CylinderGeometry(0.22, 0.22, 0.12, 24).rotateX(Math.PI / 2)
  const notch = new T.BoxGeometry(0.07, 0.24, 0.04).translate(0, 0, 0.07)
  const rollers = [new T.InstancedMesh(roller, k.clay(tone(C.sky, -0.1), true), count), new T.InstancedMesh(notch, k.clay(C.ink, true), count)]
  for (const r of rollers) {
    r.frustumCulled = false
    line.add(r)
  }
  for (let x = start + 2; x < start + length; x += 4) k.box(line, 0.5, 4, 0.5, tone(BG.blue, -0.25), x, -22.45, 0, 0.18)
  projects.forEach((_, i) => gears.push(buildMachine(k, line, i, stationX(i), -17.3, onChange)))
  const spin = new T.Matrix4()

  // 5. Results: clipped so it feeds out of the printer.
  const clip = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const printer = k.group(world, PRINTER_X, -18.3)
  k.box(printer, 8.2, 4.6, 3, C.blue, 0, 0, 0, 0.5)
  k.box(printer, 6.5, 1.7, 0.3, C.ink, 0, 0.75, 1.45, 0.2)
  k.text(printer, "Results", 0.6, C.sun, 0, 0.75, 1.58, { depth: 0.14 })
  k.disc(printer, 0.24, 0.3, C.red, -2.9, -0.85, 1.5)
  k.disc(printer, 0.24, 0.3, C.sun, -2.2, -0.85, 1.5)
  k.box(printer, 7, 0.75, 3.5, k.clay(C.ink), 0, -2.1, 0.1, 0.3)
  {
    const r = k.group(world, PRINTER_X, 0, 0.5)
    const end = -22.6 - RESULTS.length * 3.2
    const s = new T.Shape()
    s.moveTo(-2.8, -20)
    s.lineTo(2.8, -20)
    for (let i = 0; i <= 28; i++) s.lineTo(2.8 - i * 0.2, end - (i % 2) * 0.3)
    const paper = new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 })
    k.add(r, paper, k.clay(C.paper, true, clip))
    RESULTS.forEach(([n, a, b, c], i) => {
      const y = -22.3 - i * 3.2
      k.text(r, n, 0.63, k.clay(c, true, clip), -2.35, y, 0.16, { depth: 0.2, left: true })
      const map = k.texture(1000, 260, (q) => {
        q.fillStyle = C.ink
        q.font = `600 66px ${SANS}`
        q.fillText(a, 0, 80)
        q.font = `500 54px ${SANS}`
        q.fillStyle = tone(C.ink, 0.28)
        q.fillText(b, 0, 165)
      })
      k.print(r, 4.8, 1.25, map, 0.05, y - 1.22, 0.18, clip)
      if (i < RESULTS.length - 1) k.box(r, 4.7, 0.07, 0.07, k.clay(C.grey, true, clip), 0, y - 1.95, 0.18, 0.03)
    })
  }

  // 6. Contact: the person beside a clipboard waiting for the reader's project.
  k.box(world, 38, 1, 9, tone(BG.red, -0.2), PRINTER_X, -57.4, 0, 0.3)
  {
    const g = k.group(world, PRINTER_X + 1.1, -54.1, 0)
    k.box(g, 4.2, 5.4, 0.3, C.wood, 0, -0.1, 0, 0.25)
    k.box(g, 1.8, 0.55, 0.5, k.clay(tone(C.violet, 0.25)), 0, 2.45, 0.25, 0.16)
    k.disc(g, 0.15, 0.3, C.ink, 0, 2.5, 0.5)
    const p = k.group(g, 3.1, -2.5, 0.5)
    p.rotation.z = -0.12
    k.cyl(p, 0.17, 2.9, C.blue, 0, 2.15)
    k.cyl(p, 0.02, 0.7, "#f3cfa0", 0, 0.35, 0, 0.17)
    k.ball(p, 0.18, C.pink, 0, 3.6)
  }
  const blank = k.group(world)
  k.box(blank, 1.3, 1.7, 0.09, k.clay(C.paper, true), 0, 0, 0, 0.045)
  k.text(blank, "Your", 0.2, C.blue, 0, 0.42, 0.04, { depth: 0.05 })
  k.text(blank, "project", 0.17, C.blue, 0, 0.13, 0.04, { depth: 0.05 })
  for (const y of [-0.18, -0.36, -0.54]) k.box(blank, 0.94, 0.05, 0.05, C.grey, 0, y, 0.06, 0.025)

  world.add(person.g)
  // The lift they ride down the results: a platform on two ropes.
  const lift = k.group(world)
  k.box(lift, 2.6, 0.2, 1.7, C.wood, 0, -0.1, 0, 0.08)
  for (const m of [-1, 1]) k.cyl(lift, 0.035, 60, k.clay(C.ink, true), m * 1.2, 30)

  // Light follows the camera so one shadow map covers the whole journey.
  scene.add(new T.HemisphereLight("#ffffff", "#dfe3e2", 1.65))
  const key = new T.DirectionalLight("#fff3dd", 2.5)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 7
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.04
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 })
  const rim = new T.DirectionalLight("#bcd0ff", 0.7)
  scene.add(key, key.target, rim, rim.target)
  const wall = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: 0.2 }))
  wall.receiveShadow = true
  scene.add(wall)

  const camera = new T.PerspectiveCamera(FOV, 1, 0.5, 160)
  const [bg, target, point] = [new T.Color(), new T.Color(), new T.Vector3()]

  const pose = (t: number, W: number, H: number) => {
    const aspect = W / H
    const tall = aspect < 0.86
    const [a, b, q] = between(CAMERA, t)
    const cx = (c: CameraKey) => (tall ? (c.tallX ?? c.x) : aspect < 1.5 ? (c.squareX ?? c.x) : c.x)
    // How much world height the frame shows: enough for the whole shot, or just its width if it should fill the frame.
    const frame = (c: CameraKey) => {
      const w = tall ? (c.tallW ?? c.w * 0.72) : c.w
      return Math.log(c.fill ? Math.max(w / aspect, tall ? 8.7 : 0) : Math.max(c.h, w / aspect))
    }
    const x = mix(cx(a), cx(b), q)
    const y = mix(a.y, b.y, q)
    const yaw = mix(a.yaw ?? 0, b.yaw ?? 0, q)
    const pitch = mix(a.pitch ?? 0, b.pitch ?? 0, q)
    const d = Math.exp(mix(frame(a), frame(b), q)) / 2 / Math.tan((FOV * Math.PI) / 360)
    camera.aspect = aspect
    camera.position.set(x + Math.sin(yaw) * Math.cos(pitch) * d, y + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d + 0.4)
    camera.lookAt(x, y, 0.4)
    camera.updateProjectionMatrix()
    key.position.set(x - 7, y + 11, 16)
    key.target.position.set(x, y, 0)
    rim.position.set(x + 12, y - 3, 8)
    rim.target.position.set(x, y, 0)
    wall.position.set(x, y, -3.6)

    if (b.via) {
      if (q < 0.5) bg.set(a.bg).lerp(target.set(b.via), q * 2)
      else bg.set(b.via).lerp(target.set(b.bg), q * 2 - 1)
    } else bg.set(a.bg).lerp(target.set(b.bg), q)

    const at = (time: number) => {
      const [c, e, l] = between(PERSON, time)
      const [cx, ex] = tall ? [c.tallX ?? c.x, e.tallX ?? e.x] : [c.x, e.x]
      const [cy, ey] = tall ? [c.tallY ?? c.y, e.tallY ?? e.y] : [c.y, e.y]
      return { x: mix(cx, ex, l), y: mix(cy, ey, l), z: mix(c.z, e.z, l), s: mix(c.s, e.s, l), ry: mix(c.ry ?? 0, e.ry ?? 0, l) }
    }
    const me = at(t)
    const speed = (at(t + 0.01).x - at(t - 0.01).x) / 0.02 / me.s
    const air = clamp((t - JUMP[0]) / 0.2) * clamp((JUMP[1] - t) / 0.12)
    const riding = t > LIFT_FROM
    const stride = riding ? 0 : clamp(Math.abs(speed) / 3) * (1 - air)
    const still = 1 - stride
    const working = t > stopAt(0) - 0.4 && !riding
    person.g.position.set(me.x, me.y, me.z)
    person.g.scale.setScalar(me.s)
    person.g.rotation.y = mix(me.ry, Math.sign(speed) * 1.3, stride)
    person.pose(
      {
        step: me.x / me.s,
        stride,
        air,
        wave: Math.max(clamp((1.75 - t) / 0.2), clamp((t - END_AT + 0.1) / 0.2)),
        carry: clamp((t - 3.05) / 0.2) * clamp((stepAt(5) + 0.2 - t) / 0.15),
        point: still * (working ? 1 : t > 6.7 && t < 9.8 ? -1 : 0),
        look: still * (working ? 0.45 : riding && t < END_AT ? 0.35 : 0),
      },
      t,
    )
    lift.visible = riding
    lift.position.set(me.x, me.y - 0.85 * me.s, me.z)

    bench.visible = t > 1.6 && t < 6.8
    file.visible = t > 3.1 && t < stepAt(5) + 0.12
    lamps.forEach((o, i) => o.scale.setScalar(Math.max(0.01, clamp((t - stepAt(i)) / 0.1))))
    ticks.forEach((o, i) => (o.visible = t > stepAt(4) + i * 0.035))
    const stamped = clamp((t - stepAt(4) - 0.14) / 0.14)
    approved.visible = stamped > 0
    approved.scale.setScalar(1 + (1 - stamped) * 0.9)
    choice.visible = t > stepAt(2) + 0.08
    cogs[0].rotation.z = t * 3
    cogs[1].rotation.z = -t * 4.8 + 0.3
    bars.forEach((b, i) => (b.scale.y = mix(0.25, 1, clamp((t - stepAt(5) - i * 0.03) / 0.14))))
    const back = clamp((t - LOOP.from) / (LOOP.to - LOOP.from))
    loop.visible = back > 0
    // 80 rings of 12 sides, 6 indices a side.
    loop.geometry.setDrawRange(0, Math.floor(back * 80) * 72)
    arrow.visible = back === 1

    const drop = clamp((t - BLANK_FROM) / (END_AT - BLANK_FROM))
    blank.visible = drop > 0
    blank.position.set(PRINTER_X + 1.1, mix(-47, -54.3, drop * (2 - drop)), 0.3)
    blank.rotation.set(0, mix(1.5, 0, drop), 0)
    blank.scale.setScalar(2.6)

    line.visible = t > 9.7
    desk.visible = t > 5.9 && t < 11
    if (desk.visible) {
      pencil.position.set(3.4, -1.4, 0.7)
      marks.forEach((m, i) => {
        const v = clamp((t - 7.1 - i * 0.65) / 0.5)
        m.visible = v > 0 && t < 9.8
        m.geometry.setDrawRange(0, Math.floor(v * 80) * 72)
        if (v > 0 && t < 9.8) pencil.position.copy(m.geometry.parameters.path.getPointAt(v, point))
      })
    }
    if (line.visible) {
      gears.forEach((g, i) => (g.rotation.z = t * 4 * (i % 2 ? -1 : 1)))
      for (let i = 0; i < count; i++) {
        spin.makeRotationZ(-t * 9).setPosition(start + 0.5 + i * 0.95, -20.25, 3.02)
        for (const r of rollers) r.setMatrixAt(i, spin)
      }
      for (const r of rollers) r.instanceMatrix.needsUpdate = true
    }
    clip.constant = 20.2 + clamp((t - RECEIPT.from) / (RECEIPT.to - RECEIPT.from)) * (RESULTS.length * 3.2 + 5)
  }

  let [width, height, ratio, dirty] = [0, 0, Math.min(devicePixelRatio, 1.75), true]
  return {
    render(t, w, h) {
      if (dirty || w !== width || h !== height) {
        ;[width, height, dirty] = [w, h, false]
        renderer.setPixelRatio(ratio)
        renderer.setSize(w, h, false)
      }
      pose(t, w, h)
      renderer.render(scene, camera)
      return bg.getStyle()
    },
    setQuality(r) {
      ratio = r
      dirty = true
    },
    dispose() {
      disposeTree(scene)
      renderer.dispose()
    },
  }
}

