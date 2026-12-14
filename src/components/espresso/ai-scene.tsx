import { useEffect, useRef } from "react"
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  EdgesGeometry,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

import { gsap, reducedMotion } from "@/components/espresso/motion"

/* Six original 3D pieces, one per section, all built from geometry in code (no models, no photos):

   bridge   About               a client and an engineer, linked by three arcs that carry work both ways
   chip     The Kit             an AI accelerator that opens layer by layer as the toolbelt steps on
   network  Before the Ship     a neural network running forward passes; each step lights another layer
   graph    The Journey         a commit graph: a trunk with branches that leave and merge, lit as it scrolls
   cloud    Measured in prod.   an embedding space whose points regroup into new clusters for every figure
   tokens   Notes from the Build  tokens streaming through a stack of transformer layers, warming as they pass

   The page writes `controls`; the render loop eases towards them, so a scroll never jumps the picture. */

export type AiKind = "bridge" | "chip" | "network" | "graph" | "cloud" | "tokens"

export type AiControls = {
  /** 0 → 1 as the section arrives: the piece assembles. */
  enter: number
  /** 0 → 1 through the section. */
  progress: number
  /** Discrete step (the toolbelt category, the figure on show). */
  step: number
  /** Pointer, −1 … 1. Optional: the scene also reads the pointer itself. */
  px?: number
  py?: number
}

type Tone = "dark" | "light"
type State = { enter: number; progress: number; step: number; px: number; py: number }
type Build = (root: Group, tone: Tone) => { update: (t: number, s: State, dt: number) => void; camera?: [number, number, number] }

const PALETTE = {
  dark: { body: "#a9b7d0", ink: "#111a2b", line: "#efebe2", accent: "#d6a84e", soft: "#3a4d75" },
  light: { body: "#3a4d75", ink: "#16213a", line: "#16213a", accent: "#d6a84e", soft: "#a9b7d0" },
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const smooth = (v: number) => {
  const x = clamp01(v)
  return x * x * (3 - 2 * x)
}

function label(text: string, color: string) {
  const c = document.createElement("canvas")
  c.width = 512
  c.height = 96
  const ctx = c.getContext("2d")!
  ctx.font = "500 44px 'JetBrains Mono', ui-monospace, monospace"
  ctx.fillStyle = color
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(text.split("").join(" "), 256, 48)
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  const sprite = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
  sprite.scale.set(1.6, 0.3, 1)
  return sprite
}

function dot() {
  const c = document.createElement("canvas")
  c.width = c.height = 64
  const ctx = c.getContext("2d")!
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30)
  g.addColorStop(0, "#fff")
  g.addColorStop(0.55, "#fff")
  g.addColorStop(1, "rgba(255, 255, 255,0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new CanvasTexture(c)
}

// ---------------------------------------------------------------------------------------------
// 1. bridge: client ⇄ engineer

const bridge: Build = (root, tone) => {
  const p = PALETTE[tone]
  const client = new Group()
  const clientCore = new Mesh(new IcosahedronGeometry(0.42, 1), new MeshStandardMaterial({ color: p.body, roughness: 0.35, metalness: 0.6, flatShading: true }))
  const clientShell = new LineSegments(new EdgesGeometry(new IcosahedronGeometry(0.66, 1)), new LineBasicMaterial({ color: p.line, transparent: true, opacity: 0.35 }))
  client.add(clientCore, clientShell)
  const engineer = new Group()
  const engCore = new Mesh(new BoxGeometry(0.62, 0.62, 0.62), new MeshStandardMaterial({ color: p.soft, roughness: 0.4, metalness: 0.7 }))
  const engShell = new LineSegments(new EdgesGeometry(new BoxGeometry(0.95, 0.95, 0.95)), new LineBasicMaterial({ color: p.accent, transparent: true, opacity: 0.7 }))
  engineer.add(engCore, engShell)
  const l1 = label("CLIENT", p.line)
  const l2 = label("ENGINEER", p.line)
  l1.position.set(0, -0.95, 0)
  l2.position.set(0, -0.95, 0)
  client.add(l1)
  engineer.add(l2)
  root.add(client, engineer)

  const A = new Vector3(-1.75, 0, 0)
  const B = new Vector3(1.75, 0, 0)
  const curves = [0.85, 0.05, -0.8].map(
    (h, i) => new CatmullRomCurve3([A.clone(), new Vector3(-0.8, h * 0.8, (i - 1) * 0.5), new Vector3(0.8, h, (1 - i) * 0.4), B.clone()]),
  )
  const tubes = curves.map((c, i) => {
    const m = new Mesh(new TubeGeometry(c, 140, i === 1 ? 0.016 : 0.009, 6), new MeshBasicMaterial({ color: i === 1 ? p.accent : p.line, transparent: true, opacity: i === 1 ? 0.9 : 0.45 }))
    root.add(m)
    return m
  })
  const N = 18
  const sphere = new SphereGeometry(0.035, 10, 10)
  const toEng = new InstancedMesh(sphere, new MeshBasicMaterial({ color: p.accent }), N)
  const toClient = new InstancedMesh(sphere, new MeshBasicMaterial({ color: p.line }), N)
  root.add(toEng, toClient)
  const o = new Object3D()

  return {
    camera: [0, 0.25, 6.2],
    update(t, s) {
      const e = smooth(s.enter)
      client.position.lerpVectors(new Vector3(-3.2, 0, 0), A, e)
      engineer.position.lerpVectors(new Vector3(3.2, 0, 0), B, e)
      client.rotation.set(t * 0.3, t * 0.4, 0)
      engineer.rotation.set(t * 0.25, -t * 0.35, t * 0.1)
      clientShell.rotation.y = -t * 0.5
      engShell.rotation.x = t * 0.4
      l1.rotation.set(0, 0, 0)
      const draw = smooth((s.enter - 0.25) / 0.75)
      tubes.forEach((m) => {
        const g = m.geometry as TubeGeometry
        const count = g.index!.count
        const per = 6 * 6
        g.setDrawRange(0, Math.floor((count * draw) / per) * per)
      })
      for (let i = 0; i < N; i++) {
        const c = curves[i % 3]
        const f = (t * 0.16 + i / N) % 1
        const vis = draw > 0.98 ? 1 : 0
        o.position.copy(c.getPointAt(f))
        o.scale.setScalar(vis * (0.6 + Math.sin(f * Math.PI) * 0.9))
        o.updateMatrix()
        toEng.setMatrixAt(i, o.matrix)
        o.position.copy(c.getPointAt(1 - ((f + 0.5) % 1)))
        o.updateMatrix()
        toClient.setMatrixAt(i, o.matrix)
      }
      toEng.instanceMatrix.needsUpdate = true
      toClient.instanceMatrix.needsUpdate = true
      root.rotation.y = lerp(-0.25, 0.25, s.progress) + s.px * 0.25
      root.rotation.x = 0.12 + s.py * 0.12
    },
  }
}

// ---------------------------------------------------------------------------------------------
// 2. chip: an accelerator that opens layer by layer

function traces(accent: string) {
  const c = document.createElement("canvas")
  c.width = c.height = 512
  const ctx = c.getContext("2d")!
  ctx.fillStyle = "#111a2b"
  ctx.fillRect(0, 0, 512, 512)
  ctx.strokeStyle = accent
  ctx.globalAlpha = 0.55
  ctx.lineWidth = 2
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 70; i++) {
    let x = rnd() * 512
    let y = rnd() * 512
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (let k = 0; k < 4; k++) {
      if (k % 2) x += (rnd() - 0.5) * 220
      else y += (rnd() - 0.5) * 220
      ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x, y, 3.5, 0, Math.PI * 2)
    ctx.fill()
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

function cores() {
  const c = document.createElement("canvas")
  c.width = c.height = 256
  const ctx = c.getContext("2d")!
  ctx.fillStyle = "#000"
  ctx.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 3 === 0 ? "#d6a84e" : "#3a4d75"
      ctx.fillRect(12 + x * 30, 12 + y * 30, 22, 22)
    }
  return new CanvasTexture(c)
}

function engraving(ink: string) {
  const c = document.createElement("canvas")
  c.width = c.height = 512
  const ctx = c.getContext("2d")!
  ctx.fillStyle = ink
  ctx.globalAlpha = 0.75
  ctx.font = "600 54px 'JetBrains Mono', ui-monospace, monospace"
  ctx.textAlign = "center"
  ctx.fillText("PK-01", 256, 220)
  ctx.font = "500 30px 'JetBrains Mono', ui-monospace, monospace"
  ctx.fillText("NEURAL ENGINE", 256, 280)
  ctx.fillText("SHIPPED · 2026", 256, 330)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

const chip: Build = (root, tone) => {
  const p = PALETTE[tone]
  const board = new Group()
  root.add(board)
  const substrate = new Mesh(new BoxGeometry(2.6, 0.1, 2.6), new MeshStandardMaterial({ color: "#111a2b", roughness: 0.7 }))
  const traceTop = new Mesh(new PlaneGeometry(2.56, 2.56), new MeshStandardMaterial({ map: traces(p.accent), roughness: 0.6 }))
  traceTop.rotation.x = -Math.PI / 2
  traceTop.position.y = 0.051
  board.add(substrate, traceTop)

  const per = 14
  const pins = new InstancedMesh(new BoxGeometry(0.07, 0.03, 0.16), new MeshStandardMaterial({ color: p.accent, metalness: 1, roughness: 0.28 }), per * 4)
  const o = new Object3D()
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < per; i++) {
      const u = -1.1 + (i * 2.2) / (per - 1)
      o.position.set(0, -0.06, 0)
      o.rotation.set(0, 0, 0)
      if (side === 0) o.position.set(u, -0.06, 1.38)
      if (side === 1) o.position.set(u, -0.06, -1.38)
      if (side === 2) o.position.set(1.38, -0.06, u)
      if (side === 3) o.position.set(-1.38, -0.06, u)
      if (side > 1) o.rotation.y = Math.PI / 2
      o.updateMatrix()
      pins.setMatrixAt(side * per + i, o.matrix)
    }
  board.add(pins)

  const dieMat = new MeshStandardMaterial({ color: "#070a12", roughness: 0.25, metalness: 0.4, emissive: new Color(p.accent), emissiveMap: cores(), emissiveIntensity: 0.6 })
  const die = new Mesh(new BoxGeometry(1.1, 0.08, 1.1), dieMat)
  board.add(die)
  const lid = new Group()
  const lidBody = new Mesh(new BoxGeometry(1.7, 0.12, 1.7), new MeshStandardMaterial({ color: "#e0dacd", metalness: 0.9, roughness: 0.32 }))
  const lidTop = new Mesh(new PlaneGeometry(1.6, 1.6), new MeshStandardMaterial({ map: engraving("#16213a"), transparent: true, roughness: 0.5, metalness: 0.4 }))
  lidTop.rotation.x = -Math.PI / 2
  lidTop.position.y = 0.061
  lid.add(lidBody, lidTop)
  board.add(lid)

  let lastStep = 0
  let bump = 0
  let turn = 0
  return {
    camera: [0, 3.0, 5.4],
    update(t, s, dt) {
      const e = smooth(s.enter)
      if (Math.round(s.step) !== lastStep) {
        lastStep = Math.round(s.step)
        bump = 1
      }
      bump = Math.max(0, bump - dt * 1.6)
      const b = Math.sin(bump * Math.PI)
      turn = lerp(turn, lastStep * (Math.PI / 3), 1 - Math.exp(-dt * 3))
      board.position.y = lerp(-1.6, -0.1, e)
      board.rotation.set(lerp(0.9, 0.18, e) + s.py * 0.1, turn + t * 0.06 + s.px * 0.3, lerp(-0.4, 0, e))
      die.position.y = 0.09 + e * 0.32 + b * 0.08
      lid.position.y = 0.2 + e * 0.95 + b * 0.25
      lid.rotation.x = -e * 0.22 - b * 0.15
      dieMat.emissiveIntensity = 0.45 + 0.35 * Math.sin(t * 2.4) + b * 0.8
    },
  }
}

// ---------------------------------------------------------------------------------------------
// 3. network: forward passes through a small net

const network: Build = (root, tone) => {
  const p = PALETTE[tone]
  const layers = [3, 5, 6, 5, 2]
  const nodes: { pos: Vector3; layer: number }[] = []
  layers.forEach((n, L) => {
    for (let i = 0; i < n; i++) nodes.push({ pos: new Vector3(-2 + L, (i - (n - 1) / 2) * 0.48, Math.sin(i * 1.7 + L) * 0.25), layer: L })
  })
  const geo = new SphereGeometry(0.085, 16, 16)
  const mats: MeshStandardMaterial[] = []
  nodes.forEach((n) => {
    const m = new MeshStandardMaterial({ color: p.ink, roughness: 0.35, metalness: 0.3, emissive: new Color(p.accent), emissiveIntensity: 0 })
    const mesh = new Mesh(geo, m)
    mesh.position.copy(n.pos)
    mats.push(m)
    root.add(mesh)
  })
  const pairs: [number, number][] = []
  nodes.forEach((a, i) => nodes.forEach((b, j) => b.layer === a.layer + 1 && pairs.push([i, j])))
  const pos = new Float32Array(pairs.length * 6)
  const col = new Float32Array(pairs.length * 6)
  pairs.forEach(([i, j], k) => {
    pos.set([...nodes[i].pos.toArray(), ...nodes[j].pos.toArray()], k * 6)
  })
  const lg = new BufferGeometry()
  lg.setAttribute("position", new BufferAttribute(pos, 3))
  const colAttr = new BufferAttribute(col, 3).setUsage(DynamicDrawUsage)
  lg.setAttribute("color", colAttr)
  root.add(new LineSegments(lg, new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75 })))
  const base = new Color(p.soft)
  const hot = new Color(p.accent)
  const c = new Color()

  return {
    camera: [0, 0.1, 6.4],
    update(t, s) {
      const e = smooth(s.enter)
      root.scale.setScalar(lerp(0.6, 1, e))
      const lit = s.progress * (layers.length - 1) + (e > 0.5 ? 0.6 : 0)
      const wave = (t * 1.4) % (layers.length + 1.5)
      nodes.forEach((n, i) => {
        const w = Math.max(0, 1 - Math.abs(wave - n.layer) * 1.4)
        mats[i].emissiveIntensity = Math.max(n.layer <= lit ? 0.55 : 0, w * 1.4) * e
      })
      pairs.forEach(([i], k) => {
        const L = nodes[i].layer
        const w = Math.max(0, 1 - Math.abs(wave - L - 0.5) * 1.6)
        const on = Math.max(L + 1 <= lit ? 0.5 : 0, w)
        c.copy(base).lerp(hot, on)
        col.set([c.r, c.g, c.b, c.r, c.g, c.b], k * 6)
      })
      colAttr.needsUpdate = true
      root.rotation.y = -0.35 + s.px * 0.35 + Math.sin(t * 0.3) * 0.08
      root.rotation.x = s.py * 0.15
    },
  }
}

// ---------------------------------------------------------------------------------------------
// 4. graph: a commit graph growing left to right

const graph: Build = (root, tone) => {
  const p = PALETTE[tone]
  const N = 22
  const trunkPts = Array.from({ length: N }, (_, i) => new Vector3(-3.6 + i * 0.34, Math.sin(i * 0.5) * 0.08, Math.cos(i * 0.45) * 0.35))
  const trunk = new CatmullRomCurve3(trunkPts)
  root.add(new Mesh(new TubeGeometry(trunk, 220, 0.028, 8), new MeshStandardMaterial({ color: p.body, roughness: 0.5 })))
  const branchMat = new MeshStandardMaterial({ color: p.soft, roughness: 0.5 })
  for (let b = 1; b < N - 4; b += 4) {
    const a = trunkPts[b]
    const z = trunkPts[b + 3]
    const up = b % 8 === 1 ? 1 : -1
    const c = new CatmullRomCurve3([a, new Vector3(a.x + 0.3, a.y + 0.55 * up, a.z + 0.3), new Vector3(z.x - 0.3, z.y + 0.55 * up, z.z + 0.3), z])
    root.add(new Mesh(new TubeGeometry(c, 60, 0.016, 6), branchMat))
    for (let k = 1; k < 3; k++) {
      const m = new Mesh(new SphereGeometry(0.06, 12, 12), new MeshStandardMaterial({ color: p.soft, roughness: 0.4 }))
      m.position.copy(c.getPointAt(k / 3))
      root.add(m)
    }
  }
  const mats = trunkPts.map((pt) => {
    const m = new MeshStandardMaterial({ color: p.ink, roughness: 0.35, emissive: new Color(p.accent), emissiveIntensity: 0 })
    const mesh = new Mesh(new SphereGeometry(0.09, 16, 16), m)
    mesh.position.copy(pt)
    root.add(mesh)
    return m
  })
  const head = new Mesh(new OctahedronGeometry(0.16), new MeshStandardMaterial({ color: p.accent, emissive: new Color(p.accent), emissiveIntensity: 0.6 }))
  root.add(head)

  return {
    camera: [0, 0.6, 5.2],
    update(t, s) {
      const e = smooth(s.enter)
      const reach = clamp01(s.progress * 0.85 + e * 0.15) * (N - 1)
      mats.forEach((m, i) => (m.emissiveIntensity = i <= reach ? 0.7 : 0))
      head.position.copy(trunk.getPointAt(clamp01(reach / (N - 1))))
      head.position.y += 0.28 + Math.sin(t * 2) * 0.04
      head.rotation.y = t * 1.5
      root.position.x = lerp(1.6, -1.2, clamp01(reach / (N - 1)))
      root.rotation.set(0.18 + s.py * 0.1, -0.2 + s.px * 0.25, 0)
      root.scale.setScalar(lerp(0.7, 1, e))
    },
  }
}

// ---------------------------------------------------------------------------------------------
// 5. cloud: an embedding space that regroups for every figure

const cloud: Build = (root, tone) => {
  const p = PALETTE[tone]
  const N = 900
  const K = 5
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 0.55
  const layouts: Float32Array[] = []
  for (let L = 0; L < 6; L++) {
    const centres = Array.from({ length: K }, () => new Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize().multiplyScalar(1.1 + rnd() * 0.4))
    const arr = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      const c = centres[i % K]
      arr.set([c.x + gauss() * 0.55, c.y + gauss() * 0.55, c.z + gauss() * 0.55], i * 3)
    }
    layouts.push(arr)
  }
  const pos = new Float32Array(layouts[0])
  const col = new Float32Array(N * 3)
  const g = new BufferGeometry()
  const posAttr = new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage)
  const colAttr = new BufferAttribute(col, 3).setUsage(DynamicDrawUsage)
  g.setAttribute("position", posAttr)
  g.setAttribute("color", colAttr)
  const mat = new PointsMaterial({ size: 0.075, vertexColors: true, map: dot(), alphaTest: 0.4, transparent: true, sizeAttenuation: true })
  root.add(new Points(g, mat))
  const halo = new Mesh(new IcosahedronGeometry(2.1, 2), new MeshBasicMaterial({ color: p.soft, wireframe: true, transparent: true, opacity: 0.18 }))
  root.add(halo)
  const ink = new Color(p.body)
  const hot = new Color(p.accent)
  const c = new Color()

  return {
    camera: [0, 0, 6.4],
    update(t, s, dt) {
      const step = Math.max(0, Math.round(s.step)) % layouts.length
      const target = layouts[step]
      const k = 1 - Math.exp(-dt * 3.2)
      const e = smooth(s.enter)
      for (let i = 0; i < N * 3; i++) pos[i] = lerp(pos[i], target[i] * e, k)
      for (let i = 0; i < N; i++) {
        c.copy(ink).lerp(hot, i % K === step % K ? 1 : 0)
        col[i * 3] = lerp(col[i * 3], c.r, k)
        col[i * 3 + 1] = lerp(col[i * 3 + 1], c.g, k)
        col[i * 3 + 2] = lerp(col[i * 3 + 2], c.b, k)
      }
      posAttr.needsUpdate = true
      colAttr.needsUpdate = true
      root.rotation.y = t * 0.12 + s.px * 0.4
      root.rotation.x = 0.2 + s.py * 0.2
      halo.rotation.y = -t * 0.05
    },
  }
}

// ---------------------------------------------------------------------------------------------
// 6. tokens: a stream through transformer layers

const tokens: Build = (root, tone) => {
  const p = PALETTE[tone]
  const slabs = [-1.2, -0.4, 0.4, 1.2].map((x) => {
    const g = new Group()
    const m = new MeshStandardMaterial({ color: p.soft, transparent: true, opacity: 0.28, roughness: 0.2, emissive: new Color(p.accent), emissiveIntensity: 0, depthWrite: false })
    g.add(new Mesh(new BoxGeometry(0.1, 1.7, 1.7), m))
    g.add(new LineSegments(new EdgesGeometry(new BoxGeometry(0.1, 1.7, 1.7)), new LineBasicMaterial({ color: p.line, transparent: true, opacity: 0.5 })))
    g.position.x = x
    root.add(g)
    return { g, m, x }
  })
  const N = 60
  const lanes = 5
  const cube = new BoxGeometry(0.15, 0.15, 0.15)
  const mesh = new InstancedMesh(cube, new MeshStandardMaterial({ roughness: 0.4, metalness: 0.2 }), N)
  const glow = new InstancedMesh(new SphereGeometry(0.05, 8, 8), new MeshBasicMaterial({ color: p.accent, blending: AdditiveBlending, transparent: true, opacity: 0.6 }), N)
  root.add(mesh, glow)
  const o = new Object3D()
  const cold = new Color(p.ink)
  const warm = new Color(p.accent)
  const c = new Color()
  const offs = Array.from({ length: N }, (_, i) => ({ lane: i % lanes, phase: (i * 0.6180339) % 1, z: ((i * 7) % 5) / 5 - 0.4 }))
  let flow = 0

  return {
    camera: [0, 0.6, 5.6],
    update(t, s, dt) {
      const e = smooth(s.enter)
      flow += dt * (0.08 + s.progress * 0.08)
      offs.forEach((d, i) => {
        const f = (d.phase + flow) % 1
        const x = -3.2 + f * 6.4
        const y = (d.lane - (lanes - 1) / 2) * 0.32 + Math.sin(f * 9 + d.lane) * 0.05
        o.position.set(x, y, d.z * 1.2)
        o.rotation.set(f * 4, f * 6, 0)
        const edge = Math.min(1, f * 8, (1 - f) * 8)
        o.scale.setScalar(edge * e)
        o.updateMatrix()
        mesh.setMatrixAt(i, o.matrix)
        c.copy(cold).lerp(warm, smooth((x + 1.4) / 2.6))
        mesh.setColorAt(i, c)
        o.scale.setScalar(edge * e * (x > 1.2 ? 1 : 0))
        o.updateMatrix()
        glow.setMatrixAt(i, o.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      glow.instanceMatrix.needsUpdate = true
      slabs.forEach((sl, i) => {
        sl.m.emissiveIntensity = (0.25 + 0.25 * Math.sin(t * 3 - i * 0.9)) * e
        sl.g.position.y = lerp(-2, 0, smooth(s.enter * 1.4 - i * 0.1))
      })
      root.rotation.set(0.22 + s.py * 0.12, -0.55 + s.px * 0.3, 0)
    },
  }
}

const BUILDS: Record<AiKind, Build> = { bridge, chip, network, graph, cloud, tokens }

// ---------------------------------------------------------------------------------------------

export function AiScene({
  kind,
  controls,
  tone = "light",
  className = "",
  label: aria,
}: {
  kind: AiKind
  controls: React.RefObject<AiControls>
  tone?: Tone
  className?: string
  label?: string
}) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.toneMappingExposure = tone === "dark" ? 1.05 : 1.15
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block"

    const scene = new Scene()
    const pmrem = new PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    scene.add(new HemisphereLight(0xefebe2, 0x111a2b, tone === "dark" ? 0.9 : 1.3))
    const key = new DirectionalLight(0xa9b7d0, 2.2)
    key.position.set(3, 5, 4)
    scene.add(key)

    const root = new Group()
    scene.add(root)
    const built = BUILDS[kind](root, tone)
    const [cx, cy, cz] = built.camera ?? [0, 0, 6]
    const camera = new PerspectiveCamera(32, 1, 0.1, 50)
    camera.position.set(cx, cy, cz)
    camera.lookAt(0, 0, 0)

    const state: State = { enter: 0, progress: 0, step: 0, px: 0, py: 0 }
    const pointer = { x: 0, y: 0 }
    const onPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      pointer.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
      pointer.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
    }
    window.addEventListener("pointermove", onPointer, { passive: true })

    const resize = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      // Keep the piece inside narrow boxes: pull back as the box gets taller than it is wide.
      camera.position.set(cx, cy, cz * Math.max(1, 1.5 / camera.aspect))
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()

    const still = reducedMotion()
    let visible = false
    const io = new IntersectionObserver(([entry]) => (visible = !!entry?.isIntersecting), { rootMargin: "20% 0px" })
    io.observe(el)

    let t = 0
    const frame = (_time: number, deltaMs: number) => {
      if (!visible) return
      const dt = Math.min(0.05, deltaMs / 1000)
      const c = controls.current
      const k = 1 - Math.exp(-dt * (still ? 60 : 4))
      state.enter = lerp(state.enter, still ? 1 : c.enter, k)
      state.progress = lerp(state.progress, c.progress, k)
      state.step = c.step
      state.px = lerp(state.px, c.px ?? pointer.x, 1 - Math.exp(-dt * 3))
      state.py = lerp(state.py, c.py ?? pointer.y, 1 - Math.exp(-dt * 3))
      if (!still) t += dt
      built.update(t, state, still ? 1 : dt)
      renderer.render(scene, camera)
    }
    gsap.ticker.add(frame)

    return () => {
      gsap.ticker.remove(frame)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener("pointermove", onPointer)
      scene.traverse((o) => {
        const m = o as Mesh
        m.geometry?.dispose()
        const mat = m.material as Material | Material[] | undefined
        ;(Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
          const withMap = x as Material & { map?: { dispose(): void } | null; emissiveMap?: { dispose(): void } | null }
          withMap.map?.dispose()
          withMap.emissiveMap?.dispose()
          x.dispose()
        })
      })
      env.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [kind, tone, controls])

  return <div ref={host} role="img" aria-label={aria} className={className} />
}
