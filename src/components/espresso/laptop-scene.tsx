import { useEffect, useRef } from "react"
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  type Object3D,
} from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

import { gsap, reducedMotion } from "@/components/espresso/motion"

// "Classic Laptop" by Arrangemonk, Poly Haven, CC0. The lid is its own node, hinged at its base,
// and the screen is a flat quad facing +z at x ±0.224, y 0.058–0.425 in the lid's space.
const MODEL = "/models/classic_laptop/classic_laptop_1k.gltf"
const SCREEN = { w: 0.449, h: 0.367, y: 0.2415, z: 0.0068 }
const LID_OPEN = -0.22 // tilted a little back from upright
const LID_SHUT = 1.5

/** Shared, mutable controls: the page writes them, the render loop eases towards them. */
export type LaptopControls = {
  /** 0 at rest, 1 when the hero has scrolled away: the laptop turns and its lid folds shut. */
  scroll: number
  /** Pointer position over the page, −1 … 1. */
  px: number
  py: number
  /** Fire to run the agent on screen: a flash and a little hop. */
  run: () => void
  /** The opening move: the laptop swings round and its lid opens. Safe to call before the model loads. */
  open: () => void
}

// What the screen types out, line by line: an agent loop, in the palette's amber.
const SCRIPT = [
  "$ agent run --task ingest-catalog",
  "> plan: scrape 4 sources, structure, embed",
  "> tool fetch_page  200 OK  312ms",
  "> tool extract_fields  42 fields",
  "> tool check_conflicts  0 open",
  "> embed  1536 dims -> pgvector",
  "> stream: done in ~20s",
  "",
  "$ agent eval --suite regression",
  "> 128 cases  126 pass  2 flagged",
  "> a person reviews the 2",
]

function makeScreen() {
  const canvas = document.createElement("canvas")
  canvas.width = 640
  canvas.height = 524
  const ctx = canvas.getContext("2d")!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  let chars = 0
  let flash = 0
  let last = 0
  const total = SCRIPT.reduce((n, l) => n + l.length + 8, 0)

  const draw = (now: number, still: boolean) => {
    if (!still && now - last < 45) return
    last = now
    chars = still ? total : (chars + 2) % (total + 60)
    ctx.fillStyle = "#070a12"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    // scanline glow
    const g = ctx.createRadialGradient(320, 262, 40, 320, 262, 420)
    g.addColorStop(0, "rgba(214, 168, 78,0.10)")
    g.addColorStop(1, "rgba(0, 0, 0,0)")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.font = "22px ui-monospace, SFMono-Regular, Menlo, monospace"
    ctx.textBaseline = "top"
    let left = chars
    let y = 30
    for (const line of SCRIPT) {
      if (left <= 0) break
      const shown = line.slice(0, Math.max(0, left))
      ctx.fillStyle = line.startsWith("$") ? "#efebe2" : "#d6a84e"
      ctx.fillText(shown, 28, y)
      if (left < line.length && Math.floor(now / 400) % 2 === 0) ctx.fillRect(28 + ctx.measureText(shown).width + 3, y + 2, 11, 20)
      left -= line.length + 8
      y += 38
    }
    if (flash > 0.01) {
      ctx.fillStyle = `rgba(239, 235, 226,${flash})`
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      flash *= 0.86
    }
    texture.needsUpdate = true
  }
  return {
    texture,
    draw,
    flash: () => {
      flash = 0.9
      chars = 0
    },
  }
}

/**
 * The hero's 3D centrepiece (and the footer's). Renders only while on screen.
 * The hero variant opens on `controls.open()` and folds up with `controls.scroll`; the footer one just idles.
 */
export function LaptopScene({
  controls,
  variant = "hero",
  className = "",
  onReady,
}: {
  controls: React.RefObject<LaptopControls>
  variant?: "hero" | "footer"
  className?: string
  onReady?: () => void
}) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const still = reducedMotion()

    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    el.appendChild(renderer.domElement)
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block"

    const scene = new Scene()
    const pmrem = new PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    scene.environmentIntensity = 0.35

    const key = new DirectionalLight(new Color("#a9b7d0"), 2.6)
    key.position.set(-1.2, 1.6, 1.4)
    const rim = new DirectionalLight(new Color("#d6a84e"), 2.2)
    rim.position.set(1.4, 0.8, -1.6)
    scene.add(key, rim, new HemisphereLight(new Color("#efebe2"), new Color("#111a2b"), 0.5))

    const camera = new PerspectiveCamera(variant === "hero" ? 26 : 30, 1, 0.01, 20)
    // Hero: small enough to sit in the middle column between the readout and the tagline.
    if (variant === "hero") camera.position.set(0, 0.78, 2.55)
    else camera.position.set(0, 0.7, 2.4)
    camera.lookAt(0, 0.17, 0)

    // turn: spins the whole laptop; tilt: follows the pointer; lid: hinge angle.
    const rig = new Group()
    const turn = new Group()
    rig.add(turn)
    scene.add(rig)
    const screen = makeScreen()
    let lid: Object3D | null = null
    const pose = { turn: variant === "hero" ? -2.2 : -0.5, lid: LID_SHUT, lift: -0.25, hop: 0 }
    const eased = { tx: 0, ty: 0, scroll: 0 }

    let disposed = false
    new GLTFLoader().load(MODEL, (gltf) => {
      if (disposed) return
      const model = gltf.scene
      model.position.set(0, 0, 0.02)
      turn.add(model)
      lid = model.getObjectByName("classic_laptop_screen") ?? null
      if (lid) {
        const plane = new Mesh(new PlaneGeometry(SCREEN.w, SCREEN.h), new MeshBasicMaterial({ map: screen.texture, toneMapped: false }))
        plane.position.set(0, SCREEN.y, SCREEN.z)
        lid.add(plane)
        lid.rotation.x = pose.lid
      }
      onReady?.()
      if (variant === "footer" || still) {
        Object.assign(pose, { turn: variant === "hero" ? -0.42 : -0.5, lid: LID_OPEN, lift: 0 })
      }
    })

    controls.current.run = () => {
      screen.flash()
      if (still) return
      gsap.fromTo(pose, { hop: 0 }, { hop: 1, duration: 0.7, ease: "power2.out", yoyo: true, repeat: 1 })
    }
    controls.current.open = () => {
      if (still) return
      gsap.to(pose, { turn: -0.42, lift: 0, duration: 2.4, ease: "expo.out" })
      gsap.to(pose, { lid: LID_OPEN, duration: 2, delay: 0.5, ease: "power3.inOut" })
    }

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      // Keep the laptop the same size relative to the shorter side on wide and narrow screens.
      camera.zoom = w / h < 1 ? Math.max(0.55, w / h) : 1
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" })
    io.observe(el)

    // GSAP's ticker hands over seconds.
    const tick = (time: number) => {
      if (!visible || disposed) return
      const c = controls.current
      const k = still ? 1 : 0.08
      eased.tx += (c.py * 0.12 - eased.tx) * k
      eased.ty += (c.px * 0.3 - eased.ty) * k
      eased.scroll += (c.scroll - eased.scroll) * (still ? 1 : 0.12)
      const s = variant === "hero" ? eased.scroll : 0
      const t = time

      turn.rotation.y = pose.turn + s * Math.PI * 1.15 + (variant === "footer" && !still ? Math.sin(t * 0.35) * 0.35 : 0)
      rig.rotation.x = eased.tx + s * 0.35
      rig.rotation.y = eased.ty
      rig.position.y = pose.lift + (still ? 0 : Math.sin(t * 1.1) * 0.012) + pose.hop * 0.05 + s * 0.12
      rig.scale.setScalar(1 - s * 0.25)
      if (lid) lid.rotation.x = pose.lid + (LID_SHUT - pose.lid) * Math.min(1, s * 1.3) - pose.hop * 0.12
      screen.draw(time * 1000, still)
      renderer.render(scene, camera)
    }
    gsap.ticker.add(tick)

    return () => {
      disposed = true
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
      scene.traverse((o) => {
        const m = o as Mesh
        m.geometry?.dispose()
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
        mats.forEach((mat) => {
          Object.values(mat).forEach((v) => (v as { isTexture?: boolean; dispose?: () => void })?.isTexture && (v as { dispose: () => void }).dispose())
          mat.dispose()
        })
      })
      screen.texture.dispose()
      env.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant])

  return <div ref={host} data-laptop className={className} />
}
