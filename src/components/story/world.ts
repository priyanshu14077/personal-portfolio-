import * as T from "three"

import { resume } from "@/data/resume"
import { createClay, disposeTree } from "./clay"
import { BG, C, tone } from "./palette"
import { loadPerson } from "./person"
import { between, CAMERA, clamp, END_AT, JUMP, LIFT_FROM, mix, PERSON, stepAt, stopAt, type CameraKey } from "./timeline"

const SANS = '"Instrument Sans", sans-serif'
const HAND = '"Patrick Hand", cursive'
const FOV = 28

export type StoryWorld = {
  /** Draws the story at `t` screens and returns the background colour. */
  render: (t: number, width: number, height: number) => string
  setQuality: (pixelRatio: number) => void
  dispose: () => void
}

/** Builds the whole clay set. `onChange` fires when a screenshot arrives and the scene needs redrawing. */
export async function createWorld(canvas: HTMLCanvasElement, _onChange: () => void): Promise<StoryWorld> {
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

  world.add(person.g)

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
  const [bg, target] = [new T.Color(), new T.Color()]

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

