import * as T from "three"

import { C, tone } from "./palette"
import parts from "./person.json"

type Part = { v: number; i: number; o: number; t: number; c?: number }
export type Pose = {
  /** Distance walked, in the person's own units, and how hard they are walking (0 to 1). */
  step: number
  stride: number
  wave: number
  carry: number
  /** Arm out to a side: negative is their right. */
  point: number
  air: number
  look: number
}

const SKIN = "#c08a66"
const COLORS: Record<string, string> = {
  head: SKIN, hand: SKIN, hair: "#1f1a18", brows: "#2a201b", lips: "#ab6b5c", mouth: "#63382d",
  torso: C.red, arm: C.red, fore: C.red, strings: C.paper, hips: "#33475a", thigh: "#33475a", shin: "#33475a", shoe: C.paper, sole: tone(C.grey, 0.3),
}

/**
 * The person who leads the story: 1.7 units tall with their middle at 0. The parts in person.bin were
 * sculpted from distance fields and hang from joints, so one mesh set does every pose.
 */
export async function loadPerson() {
  const response = await fetch("/story/person.bin")
  if (!response.ok) throw new Error(`person.bin: ${response.status}`)
  const buffer = await response.arrayBuffer()
  const g = new T.Group()

  const shapes = new Map<string, [T.BufferGeometry, T.Material]>()
  const shape = (name: keyof typeof parts) => {
    let s = shapes.get(name)
    if (!s) {
      const m: Part = parts[name]
      const geometry = new T.BufferGeometry()
      geometry.setAttribute("position", new T.BufferAttribute(Float32Array.from(new Int16Array(buffer, m.o, m.v * 3), (n) => n / 50000), 3))
      geometry.setAttribute("normal", new T.BufferAttribute(new Int8Array(buffer, m.o + m.v * 6, m.v * 3), 3, true))
      if (m.c !== undefined) geometry.setAttribute("color", new T.BufferAttribute(new Uint8Array(buffer, m.c, m.v * 3), 3, true))
      geometry.setIndex(new T.BufferAttribute(new Uint16Array(buffer, m.t, m.i), 1))
      s = [geometry, new T.MeshStandardMaterial({ color: COLORS[name], roughness: name === "hair" ? 0.5 : 0.72, vertexColors: m.c !== undefined })]
      shapes.set(name, s)
    }
    return s
  }
  /** Hangs a part from its joint; `side` -1 mirrors it. */
  const joint = (p: T.Object3D, name: keyof typeof parts, x = 0, y = 0, z = 0, side = 1) => {
    const o = new T.Group()
    o.position.set(x, y, z)
    const mesh = new T.Mesh(...shape(name))
    mesh.scale.x = side
    mesh.castShadow = mesh.receiveShadow = true
    o.add(mesh)
    p.add(o)
    return o
  }

  const waist = joint(g, "torso", 0, 0.135)
  joint(waist, "hips")
  joint(waist, "strings")
  const head = joint(waist, "head", 0, 0.447, -0.003)
  for (const n of ["hair", "brows", "lips", "mouth"] as const) joint(head, n)
  const eye = [["#f1ede6", 0.0166, 0.0655], ["#4a2b1a", 0.0086, 0.0746], ["#0c0807", 0.0042, 0.0796]] as const
  for (const side of [-1, 1])
    for (const [color, r, z] of eye) {
      const m = new T.Mesh(new T.SphereGeometry(r, 20, 14), new T.MeshStandardMaterial({ color, roughness: 0.25 }))
      m.position.set(side * 0.0315, 0.17, z)
      head.add(m)
    }
  const limbs = [-1, 1].map((side) => {
    const arm = joint(waist, "arm", side * 0.178, 0.372, -0.008, side)
    const fore = joint(arm, "fore", 0, -0.27, 0, side)
    const hand = joint(fore, "hand", 0, -0.245, 0, side)
    const thigh = joint(waist, "thigh", side * 0.082, -0.08, 0, side)
    const shin = joint(thigh, "shin", 0, -0.41, 0, side)
    const shoe = joint(shin, "shoe", 0, -0.4, 0, side)
    joint(shoe, "sole", 0, 0, 0, side)
    return { side, arm, fore, hand, thigh, shin, shoe }
  })
  /** Held in both hands. */
  const hold = new T.Group()
  hold.position.set(0, 0.17, 0.36)
  hold.rotation.x = -0.25
  waist.add(hold)

  const { lerp } = T.MathUtils
  const pose = (p: Pose, t: number) => {
    // One full cycle covers about 1.7 units, so planted feet don't slide.
    const phase = (p.step / 1.7) * Math.PI * 2
    waist.position.y = 0.135 - 0.9 * (1 - Math.cos(0.5 * p.stride * Math.sin(phase)))
    waist.rotation.set(p.stride * 0.06, Math.sin(phase) * 0.08 * p.stride, 0)
    head.rotation.set(-p.stride * 0.04 + p.carry * 0.1, p.look, 0)
    for (const { side, arm, fore, hand, thigh, shin, shoe } of limbs) {
      const a = phase + (side > 0 ? 0 : Math.PI)
      thigh.rotation.x = lerp(-Math.sin(a) * 0.5 * p.stride, side > 0 ? -1 : -0.35, p.air)
      thigh.rotation.z = side * 0.03
      shin.rotation.x = lerp((0.1 + 0.8 * Math.max(0, Math.cos(a))) * p.stride, side > 0 ? 1.3 : 0.9, p.air)
      shoe.rotation.x = -(thigh.rotation.x + shin.rotation.x) * 0.7
      const wave = side > 0 ? p.wave : 0
      const point = Math.max(0, side * p.point)
      let [x, z, ex, ez] = [Math.sin(a) * 0.45 * p.stride, side * 0.12, -0.22 - 0.4 * p.stride, 0]
      const to = (w: number, ...v: number[]) => ([x, z, ex, ez] = [x, z, ex, ez].map((n, i) => lerp(n, v[i], w)))
      to(p.carry, -0.62, -side * 0.02, -1.05, -side * 0.12)
      to(point, -0.25, side * 1.2, -0.2, side * 0.25)
      to(p.air, -0.5, side * 1.1, -0.5, side * 0.4)
      to(wave, -0.2, side * 1.05, -0.1, side * (2.05 + Math.sin(t * 16) * 0.28))
      arm.rotation.set(x, 0, z)
      fore.rotation.set(ex, 0, ez)
      hand.rotation.y = side * wave * 1.3
    }
  }
  return { g, hold, pose }
}
