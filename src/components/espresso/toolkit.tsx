import { useRef } from "react"
import { ChapterMark } from "@/components/espresso/chapter"
import type { SimpleIcon } from "simple-icons"

import { gsap, reducedMotion, RollText, ScrollTrigger, SplitWords, useGsap } from "@/components/espresso/motion"
import { Photo } from "@/components/espresso/photo"
import { AiScene, type AiControls } from "@/components/espresso/ai-scene"
import { toolbelt } from "@/data/field"
import { aiAndBackend, cloudDataAndFrontend } from "@/data/stack"

const pad = (n: number) => String(n).padStart(2, "0")

// Toolbelt names are written for people ("Anthropic SDK (Claude)"); match them to Simple Icons marks.
const ALIASES: Record<string, string> = {
  "anthropic sdk (claude)": "anthropic sdk",
  "gcp cloud run": "google cloud",
  "gcp pub/sub": "google cloud",
  nginx: "nginx",
  "react native": "react",
}
const ICONS = new Map<string, SimpleIcon>(
  [...aiAndBackend, ...cloudDataAndFrontend].flatMap((t) => (t.icon ? [[t.name.toLowerCase(), t.icon] as const] : [])),
)
const iconFor = (tool: string) => ICONS.get(ALIASES[tool.toLowerCase()] ?? tool.toLowerCase())

function Mark({ icon, name, className = "" }: { icon?: SimpleIcon; name: string; className?: string }) {
  return icon ? (
    <svg viewBox="0 0 24 24" aria-hidden className={`fill-current ${className}`}>
      <path d={icon.path} />
    </svg>
  ) : (
    <span aria-hidden className={`grid place-items-center font-display text-[0.8em] leading-none font-semibold ${className}`}>
      {name.replace(/[^A-Za-z]/g, "").slice(0, 2)}
    </span>
  )
}

function Tile({ tool }: { tool: string }) {
  const icon = iconFor(tool)
  return (
    <li
      data-tile
      className="group/tile flex items-center gap-3 border border-paper/15 bg-navy/70 px-[max(12px,1vw)] py-[max(10px,0.8vw)] backdrop-blur-sm transition-colors duration-300 hover:border-sand/60 hover:bg-navy"
    >
      <Mark icon={icon} name={tool} className="size-[max(20px,1.6vw)] shrink-0 text-sand transition-transform duration-500 ease-film group-hover/tile:scale-110 group-hover/tile:rotate-[-8deg]" />
      <span className="text-[clamp(13px,1vw,16px)] leading-tight text-paper">{tool}</span>
    </li>
  )
}

/** Two rows of every mark in the stack, scrolling opposite ways; scroll speed pushes them faster. */
function LogoRails() {
  const all = [...aiAndBackend, ...cloudDataAndFrontend]
  const rows = [all.slice(0, Math.ceil(all.length / 2)), all.slice(Math.ceil(all.length / 2))]
  return (
    <div aria-hidden className="space-y-3 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      {rows.map((row, r) => (
        <div key={r} className="overflow-hidden">
          <div data-rail={r} className="flex w-max gap-10 will-change-transform">
            {[...row, ...row, ...row].map((t, i) => (
              <span key={i} className="flex items-center gap-2.5 text-[clamp(12px,0.95vw,15px)] whitespace-nowrap text-paper/45">
                <Mark icon={t.icon} name={t.name} className="size-4 text-paper/55" />
                {t.name}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function Toolkit() {
  const root = useRef<HTMLElement>(null)
  const box = useRef<AiControls>({ enter: 0, progress: 0, step: 0, px: 0, py: 0 })
  const n = toolbelt.length

  useGsap(root, () => {
    const el = root.current!
    const q = gsap.utils.selector(el)
    const groups = q("[data-group]")
    const labels = q("[data-cat]")
    const still = reducedMotion()

    // Rails drift for ever; scrolling adds a push in the direction of travel.
    // Each rail holds three copies, so sliding by a third loops seamlessly.
    const rails = q("[data-rail]").map((rail, i) =>
      gsap.fromTo(rail, { xPercent: i === 0 ? 0 : -100 / 3 }, { xPercent: i === 0 ? -100 / 3 : 0, duration: 60, ease: "none", repeat: -1 }),
    )
    // Scroll velocity pushes the rails faster, then they ease back. The boost lives on a plain object
    // and is copied into each rail's timeScale, so no tween ever targets another tween.
    if (still) rails.forEach((t) => t.pause())
    else {
      const speed = { v: 1 }
      const apply = () => rails.forEach((t) => t.timeScale(speed.v))
      let settle: gsap.core.Tween | null = null
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          speed.v = 1 + Math.min(8, Math.abs(self.getVelocity()) / 300)
          apply()
          settle?.kill()
          settle = gsap.to(speed, { v: 1, duration: 1.2, delay: 0.1, ease: "power2.out", onUpdate: apply })
        },
      })
    }

    const mm = gsap.matchMedia()

    mm.add("(min-width: 900px)", () => {
      gsap.from(q("[data-word]"), { yPercent: 110, duration: 1.1, stagger: 0.05, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 70%", once: true } })

      // Pinned: one step per category. The bag empties upwards and the next category's tools fly in
      // from scattered, tilted positions; the indicator and the counter follow.
      const setActive = (i: number) => labels.forEach((l, j) => l.toggleAttribute("data-on", i === j))
      setActive(0)
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: `+=${(n - 1) * 70}%`,
          pin: true,
          scrub: 1,
          snap: still ? undefined : { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, ease: "power2.inOut" },
          onUpdate: (self) => {
            setActive(Math.round(self.progress * (n - 1)))
            box.current.step = Math.round(self.progress * (n - 1))
            box.current.progress = self.progress
          },
        },
      })
      groups.forEach((g, i) => {
        const tiles = g.querySelectorAll("[data-tile]")
        if (i > 0) {
          tl.set(g, { autoAlpha: 1 }, i - 1 + 0.25)
          tl.fromTo(
            tiles,
            {
              autoAlpha: 0,
              y: () => gsap.utils.random(140, 260),
              x: () => gsap.utils.random(-120, 120),
              rotation: () => gsap.utils.random(-22, 22),
              scale: 0.7,
            },
            { autoAlpha: 1, y: 0, x: 0, rotation: 0, scale: 1, duration: 0.45, stagger: 0.035, ease: "back.out(1.4)", immediateRender: true },
            i - 1 + 0.25,
          )
        }
        if (i < n - 1) {
          tl.to(tiles, { autoAlpha: 0, y: -120, rotation: () => gsap.utils.random(-10, 10), duration: 0.3, stagger: 0.02, ease: "power2.in" }, i)
          tl.set(g, { autoAlpha: 0 }, i + 0.45)
        }
      })
      tl.fromTo(q("[data-bar]"), { yPercent: 0 }, { yPercent: (n - 1) * 100, duration: n - 1, ease: "none" }, 0)
      // The column holds n numbers, so one step is 100/n of its own height.
      tl.fromTo(q("[data-count]"), { yPercent: 0 }, { yPercent: (-(n - 1) * 100) / n, duration: n - 1, ease: "steps(" + (n - 1) + ")" }, 0)
      tl.fromTo(q("[data-bg] img"), { scale: 1.15, yPercent: -4 }, { scale: 1, yPercent: 4, duration: n - 1 }, 0)
      groups.forEach((g, i) => gsap.set(g, { autoAlpha: i === 0 ? 1 : 0 }))
    })

    // The chip rises and opens while the section scrolls up to its pin.
    ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      end: "top top",
      onUpdate: (self) => (box.current.enter = self.progress),
      onLeaveBack: () => (box.current.enter = 0),
    })

    mm.add("(max-width: 899px)", () => {
      groups.forEach((g) => gsap.set(g, { autoAlpha: 1 }))
      if (still) return
      groups.forEach((g) =>
        gsap.from(g.querySelectorAll("[data-tile]"), {
          autoAlpha: 0,
          y: 40,
          rotation: () => gsap.utils.random(-8, 8),
          duration: 0.8,
          stagger: 0.05,
          ease: "back.out(1.4)",
          scrollTrigger: { trigger: g, start: "top 85%", once: true },
        }),
      )
    })
  })

  return (
    <section
      ref={root}
      aria-labelledby="toolkit-title"
      onPointerMove={(e) => {
        box.current.px = (e.clientX / window.innerWidth) * 2 - 1
        box.current.py = (e.clientY / window.innerHeight) * 2 - 1
      }}
      className="relative isolate z-10 overflow-hidden bg-deep text-paper"
    >
      <div data-bg aria-hidden className="absolute inset-0 -z-10">
        <Photo name="stage" className="absolute inset-0" imgClassName="opacity-30" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#070a12_0%,rgba(7, 10, 18,0.6)_45%,#070a12_100%)]" />
      </div>

      <div className="flex min-h-svh flex-col justify-between gap-12 px-5 pt-[88px] pb-[2.2vw] sm:px-[2.2vw] sm:pt-[6vw] min-[900px]:h-svh">
        <div className="grid flex-1 gap-10 min-[900px]:grid-cols-[minmax(0,26vw)_1fr] min-[900px]:gap-[4vw]">
          {/* Left: title and the category list with its sliding indicator */}
          <div className="flex flex-col">
            <ChapterMark id="kit" className="mb-4 text-sand" />
            <h2 id="toolkit-title" className="font-display text-[clamp(2.2rem,4vw,4.4rem)] leading-none tracking-[-0.05em]">
              <SplitWords text="Field Kit" />
            </h2>
            <p className="mt-5 max-w-[34ch] text-[clamp(14px,1.1vw,17px)] leading-relaxed text-paper/70">
              What I carry into every engagement. The stack bends to the client's; the habits stay mine.
            </p>
            <div className="relative mt-[3vw] hidden min-[900px]:block">
              <span aria-hidden className="absolute top-0 left-0 w-px bg-sand" data-bar style={{ height: `${100 / n}%` }} />
              <ol className="border-l border-paper/15">
                {toolbelt.map((g) => (
                  <li
                    key={g.name}
                    data-cat
                    className="flex items-baseline justify-between py-[0.55vw] pl-4 text-[clamp(13px,1.05vw,16px)] text-paper/40 transition-colors duration-500 data-[on]:text-paper"
                  >
                    <span>{g.name}</span>
                    <span className="text-[11px] tabular-nums">{pad(g.tools.length)}</span>
                  </li>
                ))}
              </ol>
            </div>
            <a
              href="/uses"
              className="roll mt-6 inline-flex w-fit border border-paper/30 px-3.5 py-2 text-[13px] transition-colors hover:border-sand hover:bg-sand hover:text-ink"
            >
              <RollText text="The full setup" />
            </a>
          </div>

          {/* Right: the bag. On wide screens the groups stack in one place and swap; on narrow ones they list. */}
          <div className="relative flex flex-col gap-12 min-[900px]:block">
            {/* The accelerator: it opens layer by layer and turns a sixth for every category. */}
            <div className="pointer-events-none absolute inset-x-[8%] top-[2%] bottom-[38%] hidden min-[900px]:block">
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(45%_40%_at_50%_70%,rgba(58, 77, 117,0.4),transparent_75%)]" />
              <AiScene kind="chip" tone="dark" controls={box} label="An AI accelerator chip opening layer by layer" className="absolute inset-0" />
            </div>
            <p aria-hidden className="absolute top-0 right-0 hidden h-[1em] overflow-hidden font-display text-[clamp(4rem,9vw,10rem)] leading-none font-light text-sand/25 tabular-nums min-[900px]:block">
              <span data-count className="flex flex-col">
                {toolbelt.map((_, i) => (
                  <span key={i} className="block h-[1em]">
                    {pad(i + 1)}
                  </span>
                ))}
              </span>
            </p>
            {toolbelt.map((g, i) => (
              <div key={g.name} data-group className="min-[900px]:absolute min-[900px]:inset-x-0 min-[900px]:bottom-0">
                <p className="mb-4 text-[clamp(11px,0.9vw,13px)] tracking-[0.18em] text-sand uppercase">
                  {pad(i + 1)} · {g.name}
                </p>
                <ul className="flex flex-wrap gap-[max(8px,0.6vw)]">
                  {g.tools.map((t) => (
                    <Tile key={t} tool={t} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <LogoRails />
      </div>
    </section>
  )
}
