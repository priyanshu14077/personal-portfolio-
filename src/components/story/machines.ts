import * as T from "three"

import { projects } from "@/data/projects"
import type { Clay } from "./clay"
import { C, on, tone } from "./palette"

type Topper = (k: Clay, g: T.Group) => void
type Machine = { line: string; body: string; topper: Topper }

const sheets = (k: Clay, g: T.Group, n: number, colors: string[]) => {
  for (let i = 0; i < n; i++) k.box(g, 1.5, 0.16, 1.1, colors[i % colors.length], (i % 2) * 0.12 - 0.06, 0.1 + i * 0.17, 0, 0.05).rotation.y = (i % 3) * 0.12 - 0.12
}

/** What each project's machine says and wears on top, keyed by the title in data/projects.ts. */
const MACHINES: Record<string, Machine> = {
  Proploy: {
    line: "AI agents · RAG · Search",
    body: C.sun,
    // A marketplace awning.
    topper: (k, g) => {
      for (let i = 0; i < 7; i++) k.box(g, 0.56, 0.22, 1.7, i % 2 ? C.paper : C.red, -1.68 + i * 0.56, 0.55, 0.35, 0.1).rotation.x = 0.35
      for (const m of [-1, 1]) k.cyl(g, 0.08, 0.9, C.ink, m * 1.7, 0.25, 0.8)
    },
  },
  Dunne: {
    line: "E-commerce · CDN · Uptime",
    body: C.pink,
    // A ring with a stone.
    topper: (k, g) => {
      k.ring(g, 0.62, 0.15, C.sun, 0, 0.62, 0)
      const gem = k.add(g, new T.OctahedronGeometry(0.42), k.clay(C.sky, true), 0, 1.55, 0)
      gem.scale.y = 0.8
    },
  },
  "Emtech Solutions": {
    line: "Web design · Lead capture",
    body: C.teal,
    // Pipework and a valve, for an MEPF engineering firm.
    topper: (k, g) => {
      k.tube(g, [[-1.5, -0.2], [-1.5, 0.8], [-0.6, 1.05], [0.6, 1.05], [1.5, 0.8], [1.5, -0.2]], 0.2, C.sun)
      k.cyl(g, 0.09, 0.5, C.ink, 0, 1.35)
      k.ring(g, 0.36, 0.09, C.red, 0, 1.62).rotation.x = 1.1
    },
  },
  Veridoc: {
    line: "Document AI · Validation",
    body: C.blue,
    // Three shipping documents and a stamp.
    topper: (k, g) => {
      const s = k.group(g, -0.6)
      sheets(k, s, 3, [C.paper, C.sky, C.sun])
      k.box(g, 0.8, 0.3, 0.8, C.ink, 1.1, 0.15, 0, 0.08)
      k.cyl(g, 0.16, 0.6, C.sun, 1.1, 0.55)
      k.ball(g, 0.27, C.sun, 1.1, 0.95)
    },
  },
  Tether: {
    line: "Lead research · Outreach",
    body: C.violet,
    // An envelope.
    topper: (k, g) => {
      const e = k.group(g, 0, 0.75)
      e.rotation.z = -0.08
      k.box(e, 2, 1.3, 0.3, C.paper, 0, 0, 0, 0.1)
      k.tube(e, [[-0.92, 0.55], [-0.4, 0.1], [0, -0.12], [0.4, 0.1], [0.92, 0.55]], 0.06, C.red, 0.17)
    },
  },
  Orqen: {
    line: "Agent evals · Streaming",
    body: C.orange,
    // A judge's gavel.
    topper: (k, g) => {
      k.cyl(g, 0.7, 0.24, C.wood, -0.7, 0.12)
      const h = k.group(g, 0.1, 0.95)
      h.rotation.z = 0.5
      k.box(h, 2.1, 0.22, 0.22, C.wood, 0.6, 0, 0, 0.1)
      k.cyl(h, 0.36, 1.1, C.ink, -0.6, 0)
    },
  },
  Bidwright: {
    line: "RFP extraction · Citations",
    body: tone(C.sun, 0.2),
    topper: (k, g) => sheets(k, g, 6, [C.paper, C.pink, C.sky, C.sun]),
  },
  "Riverline voice agent": {
    line: "Voice AI · Hindi + English",
    body: tone(C.pink, -0.08),
    // A microphone.
    topper: (k, g) => {
      k.cyl(g, 0.5, 0.2, C.ink, 0, 0.1)
      k.cyl(g, 0.1, 0.8, C.ink, 0, 0.5)
      k.add(g, new T.CapsuleGeometry(0.42, 0.55, 8, 24), C.sky, 0, 1.3)
      k.ring(g, 0.43, 0.07, C.ink, 0, 1.15).rotation.x = Math.PI / 2
    },
  },
  Flowforge: {
    line: "Workflow engine · LLM nodes",
    body: C.teal,
    // Nodes and edges.
    topper: (k, g) => {
      k.tube(g, [[-1.4, 0.4], [-0.7, 0.5], [0, 1.2]], 0.07, C.ink)
      k.tube(g, [[0, 1.2], [0.6, 0.7], [1.4, 0.5]], 0.07, C.ink)
      k.ball(g, 0.36, C.sun, -1.4, 0.35)
      k.box(g, 0.75, 0.75, 0.6, C.red, 0, 1.2, 0, 0.18)
      k.ball(g, 0.36, C.pink, 1.4, 0.4)
    },
  },
  Taxops: {
    line: "Expense import · Tax",
    body: tone(C.paper, -0.08),
    // Stacks of coins.
    topper: (k, g) => {
      for (const [x, n] of [[-0.95, 2], [0, 4], [0.95, 6]] as const)
        for (let i = 0; i < n; i++) k.cyl(g, 0.42, 0.17, i % 2 ? C.orange : C.sun, x + (i % 2) * 0.05, 0.1 + i * 0.19)
    },
  },
  CEX: {
    line: "Trading simulator · P/L",
    body: C.violet,
    // Candlesticks.
    topper: (k, g) => {
      const bars: [number, number, string][] = [[0.5, 0.6, C.red], [0.75, 0.8, C.teal], [0.6, 1, C.red], [1.1, 1, C.teal]]
      bars.forEach(([h, y, c], i) => {
        k.cyl(g, 0.05, h + 0.6, C.ink, -1.2 + i * 0.8, y)
        k.box(g, 0.46, h, 0.46, c, -1.2 + i * 0.8, y, 0, 0.1)
      })
    },
  },
  "EZ Works": {
    line: "React · Drag and drop",
    body: C.orange,
    // Kanban columns.
    topper: (k, g) => {
      k.box(g, 3, 1.7, 0.2, C.paper, 0, 0.85, -0.1, 0.1)
      ;[[C.red, C.sun], [C.teal], [C.violet, C.pink, C.sky]].forEach((col, x) =>
        col.forEach((c, y) => k.box(g, 0.78, 0.38, 0.2, c, -0.95 + x * 0.95, 1.4 - y * 0.47, 0.08, 0.08)),
      )
    },
  },
}

const fallback: Machine = { line: "", body: C.sun, topper: (k, g) => void k.cyl(g, 0.36, 1.4, C.ink, 0, 0.6) }
const machineFor = (i: number) => MACHINES[projects[i].title] ?? fallback

export const machineColor = (i: number) => machineFor(i).body

/** Builds project `i`'s machine at (x, y): its real screenshot, its name, and a topper about what it does. */
export function buildMachine(k: Clay, parent: T.Object3D, i: number, x: number, y: number, onImage: () => void) {
  const p = projects[i]
  const m = machineFor(i)
  const text = on(m.body)
  const g = k.group(parent, x, y, 1.05)
  k.box(g, 5.4, 4.9, 1.7, m.body, 0, 0.2, 0, 0.42)
  for (const s of [-1, 1]) k.box(g, 0.75, 1.6, 1.7, k.clay(m.body), s * 2.2, -2.1, 0, 0.28)
  k.box(g, 4.7, 2.85, 0.25, C.ink, 0, 0.85, 0.85, 0.2)
  const map = new T.TextureLoader().load(p.screen ?? p.media, (t) => {
    // Crop to the screen like object-cover, anchored to the top of the page.
    const [want, have] = [4.3 / 2.45, t.image.width / t.image.height]
    if (have > want) t.repeat.set(want / have, 1)
    else t.repeat.set(1, have / want)
    t.offset.set((1 - t.repeat.x) / 2, 1 - t.repeat.y)
    onImage()
  })
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  k.print(g, 4.3, 2.45, map, 0, 0.85, 0.985)
  k.text(g, p.title.replace(" voice agent", "").replace(" Solutions", ""), 0.42, text, -2.25, -1.05, 0.86, { left: true, fit: 3.9 })
  const line = k.texture(900, 110, (q) => {
    q.fillStyle = text
    q.font = '600 58px "Instrument Sans", sans-serif'
    q.fillText(m.line, 0, 76, 890)
  })
  k.print(g, 4.6, 0.56, line, 0.05, -1.72, 0.9)
  k.disc(g, 0.2, 0.2, m.body === C.sun || m.body === C.blue ? C.red : C.blue, 2.2, -1.05, 0.9)
  m.topper(k, k.group(g, 0, 2.62))
  return k.gear(g, 0.66, C.paper, -2.85, 1.7, 0.1)
}
