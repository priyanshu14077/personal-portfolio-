import * as T from "three"
import { TextGeometry } from "three/addons/geometries/TextGeometry.js"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import { Font, type FontData } from "three/addons/loaders/FontLoader.js"

import { C } from "./palette"
import typeface from "./dela-gothic.typeface.json"

type Paint = string | T.Material
type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void

export function drawCanvas(w: number, h: number, draw: Draw) {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  draw(c.getContext("2d")!, w, h)
  return c
}

/** Seeded, so the clay is dented the same way on every visit. */
export function random(seed = 7) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

/** Thumb dents and faint fingerprint ridges, tiled over every surface. */
function dents() {
  const rnd = random()
  const t = new T.CanvasTexture(
    drawCanvas(512, 512, (g, w, h) => {
      g.fillStyle = "#808080"
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 90; i++) {
        const [x, y, r, v] = [rnd() * w, rnd() * h, 25 + rnd() * 70, rnd() < 0.5 ? 0 : 255]
        for (const dx of [-w, 0, w])
          for (const dy of [-h, 0, h]) {
            const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r)
            q.addColorStop(0, `rgba(${v},${v},${v},.2)`)
            q.addColorStop(1, `rgba(${v},${v},${v},0)`)
            g.fillStyle = q
            g.fillRect(0, 0, w, h)
          }
      }
      g.strokeStyle = "rgba(60,60,60,.2)"
      g.lineWidth = 2
      for (let i = 0; i < 9; i++) {
        const [x, y, a] = [60 + rnd() * 390, 60 + rnd() * 390, rnd() * 3]
        for (let r = 4; r < 44; r += 5) {
          g.beginPath()
          g.ellipse(x, y, r * 0.75, r, a, 0, 6.3)
          g.stroke()
        }
      }
    }),
  )
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}

/** One clay kit per world: it remembers its materials and textures so they can all be disposed. */
export function createClay() {
  const bumpMap = dents()
  const font = new Font(typeface as unknown as FontData)
  const cache = new Map<string, T.MeshPhysicalMaterial>()

  const clay = (color: string, smooth = false, clip?: T.Plane) => {
    const key = `${color}${smooth}${clip ? "c" : ""}`
    let m = cache.get(key)
    if (!m) {
      m = new T.MeshPhysicalMaterial({ color, roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.6 })
      if (!smooth) Object.assign(m, { bumpMap, bumpScale: 2.6 })
      if (clip) Object.assign(m, { clippingPlanes: [clip], clipShadows: true })
      cache.set(key, m)
    }
    return m
  }

  const add = (p: T.Object3D, g: T.BufferGeometry, m: Paint, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(g, typeof m === "string" ? clay(m) : m)
    o.position.set(x, y, z)
    o.castShadow = o.receiveShadow = true
    p.add(o)
    return o
  }
  const box = (p: T.Object3D, w: number, h: number, d: number, c: Paint, x = 0, y = 0, z = 0, r = 0.16) => {
    // Dents stretch into wood grain on thin pieces, so those stay smooth.
    const m = typeof c === "string" && Math.min(w, h) < 0.6 ? clay(c, true) : c
    return add(p, new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z)
  }
  const cyl = (p: T.Object3D, r: number, h: number, c: Paint, x = 0, y = 0, z = 0, top = r) =>
    add(p, new T.CylinderGeometry(top, r, h, 32), c, x, y, z)
  /** A cylinder facing the camera. */
  const disc = (p: T.Object3D, r: number, d: number, c: Paint, x = 0, y = 0, z = 0) => {
    const o = cyl(p, r, d, c, x, y, z)
    o.rotation.x = Math.PI / 2
    return o
  }
  const ball = (p: T.Object3D, r: number, c: Paint, x = 0, y = 0, z = 0) => add(p, new T.SphereGeometry(r, 24, 16), c, x, y, z)
  const ring = (p: T.Object3D, r: number, tube: number, c: Paint, x = 0, y = 0, z = 0) =>
    add(p, new T.TorusGeometry(r, tube, 14, 40), c, x, y, z)
  const tube = (p: T.Object3D, pts: [number, number][], r: number, c: Paint, z = 0) =>
    add(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, z))), 80, r, 12), c)
  /** Clay lettering. `fit` caps the width; `left` anchors x at the first letter instead of the middle. */
  const text = (p: T.Object3D, s: string, size: number, c: Paint, x = 0, y = 0, z = 0, o: { depth?: number; left?: boolean; fit?: number } = {}) => {
    const g = new TextGeometry(s, {
      font,
      size,
      depth: o.depth ?? 0.12,
      curveSegments: 5,
      bevelEnabled: true,
      bevelSize: size * 0.035,
      bevelThickness: size * 0.06,
      bevelSegments: 4,
    })
    g.computeBoundingBox()
    const b = g.boundingBox!
    g.translate(o.left ? -b.min.x : -(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0)
    const m = add(p, g, typeof c === "string" ? clay(c, true) : c, x, y, z)
    if (o.fit) m.scale.setScalar(Math.min(1, o.fit / (b.max.x - b.min.x)))
    return m
  }
  const group = (p: T.Object3D, x = 0, y = 0, z = 0) => {
    const g = new T.Group()
    g.position.set(x, y, z)
    p.add(g)
    return g
  }
  const texture = (w: number, h: number, draw: Draw) => {
    const t = new T.CanvasTexture(drawCanvas(w, h, draw))
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  /** Flat print on a clay surface: small type that would be mush as lettering. */
  const print = (p: T.Object3D, w: number, h: number, map: T.Texture, x = 0, y = 0, z = 0, clip?: T.Plane) => {
    const m = new T.MeshBasicMaterial({ map, transparent: true, ...(clip && { clippingPlanes: [clip] }) })
    const o = add(p, new T.PlaneGeometry(w, h), m, x, y, z)
    o.castShadow = o.receiveShadow = false
    return o
  }
  const gear = (p: T.Object3D, r: number, c: string, x: number, y: number, z: number) => {
    const g = group(p, x, y, z)
    disc(g, r, 0.35, c)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      box(g, r * 0.46, r * 0.5, 0.35, c, Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, 0, 0.09).rotation.z = a
    }
    disc(g, r * 0.3, 0.45, C.ink)
    return g
  }
  return { clay, add, box, cyl, disc, ball, ring, tube, text, group, texture, print, gear }
}

export type Clay = ReturnType<typeof createClay>

/** Frees every geometry, material and texture under `root`. */
export function disposeTree(root: T.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    o.geometry.dispose()
    for (const m of [o.material].flat() as (T.Material & { map?: T.Texture | null; bumpMap?: T.Texture | null })[]) {
      m.map?.dispose()
      m.bumpMap?.dispose()
      m.dispose()
    }
  })
}
