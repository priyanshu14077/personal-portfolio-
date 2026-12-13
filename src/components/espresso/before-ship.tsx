import { useRef } from "react"

import { Corners, gsap, reducedMotion, useGsap } from "@/components/espresso/motion"
import { AiScene, type AiControls } from "@/components/espresso/ai-scene"
import { Photo } from "@/components/espresso/photo"
import type { PhotoKey } from "@/data/photos"

type Step = { photo: PhotoKey; label: string; title: string; text: string }

const STEPS: Step[] = [
  { photo: "embed", label: "The Embed", title: "Sit where the problem lives.", text: "Time with the people who do the work, before anyone opens an editor." },
  { photo: "spec", label: "The Spec", title: "Write the workflow down.", text: "Their process becomes a spec with numbers in it, so done means something." },
  { photo: "build", label: "The Build", title: "Small steps, each one checked.", text: "Tests first where it matters, a real browser for every screen, a diff read before it lands." },
  { photo: "ship", label: "The Ship", title: "And then, it runs.", text: "Production, measured. The figures on this page come from there." },
]

const pad = (n: number) => String(n).padStart(2, "0")

function Intro({ net }: { net: React.RefObject<AiControls> }) {
  return (
    <div data-intro className="flex w-full shrink-0 flex-col justify-center md:w-[30vw]">
      <AiScene
        kind="network"
        controls={net}
        label="A small neural network; a pulse runs through its layers and each step lights another"
        className="-ml-[2vw] mb-[1.5vw] aspect-[4/3] w-[min(100%,460px)]"
      />
      <h2 id="ship-title" className="font-display text-[clamp(2.2rem,4vw,4.4rem)] leading-none tracking-[-0.05em]">
        Before the Ship
      </h2>
      <p className="mt-[1.6vw] font-display text-[clamp(1.3rem,2.3vw,2.4rem)] leading-[1.2] tracking-[-0.043em]">
        A deployment is never just a deploy.
      </p>
      <p className="mt-4 max-w-[34ch] text-[clamp(13px,1vw,16px)] leading-relaxed text-walnut">
        Every release has a story. This is the work that happens before the merge button.
      </p>
    </div>
  )
}

function Panel({ step, n }: { step: Step; n: number }) {
  return (
    <article data-panel className="group flex w-full shrink-0 flex-col gap-8 md:h-[76svh] md:w-auto md:flex-row md:items-start md:gap-[3vw]">
      <div className="relative aspect-[16/10] w-full overflow-hidden text-paper md:h-[54svh] md:w-auto md:self-center">
        <Photo name={step.photo} className="absolute inset-0" imgClassName="scale-[1.12] object-top will-change-transform" />
        <Corners inset className="[--gap:1.4vw]" />
        <span aria-hidden className="absolute top-1/2 left-1/2 size-[5vw] min-w-10 min-h-10 -translate-x-1/2 -translate-y-1/2">
          <Corners inset className="[--gap:0px] opacity-70" />
        </span>
      </div>
      <div className="md:w-[22vw] md:max-w-[340px] md:pt-[2vw]">
        <p className="flex h-[1em] overflow-hidden font-display text-[clamp(3rem,5vw,5.2rem)] leading-none font-light text-walnut tabular-nums">
          {[...pad(n)].map((d, i) => (
            <span key={i} data-digit className="inline-block">
              {d}
            </span>
          ))}
        </p>
        <p className="mt-[2vw] text-[clamp(11px,0.85vw,13px)] text-walnut">{step.label}</p>
        <h3 data-reveal className="mt-2 font-display text-[clamp(1.3rem,2.3vw,2.3rem)] leading-[1.2] tracking-[-0.043em]">
          {step.title}
        </h3>
        <p data-reveal-soft className="mt-3 text-[clamp(13px,1vw,16px)] leading-relaxed text-walnut">
          {step.text}
        </p>
      </div>
    </article>
  )
}

export function BeforeShip() {
  const root = useRef<HTMLElement>(null)
  const net = useRef<AiControls>({ enter: 0, progress: 0, step: 0 })

  useGsap(root, () => {
    if (reducedMotion()) return
    const el = root.current!
    const mm = gsap.matchMedia()

    // The network assembles as the section arrives.
    gsap.to(net.current, { enter: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top 15%", scrub: true } })

    mm.add("(min-width: 900px)", () => {
      const track = el.querySelector<HTMLElement>("[data-track]")!
      const distance = () => track.scrollWidth - window.innerWidth
      const slide = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => (net.current.progress = self.progress),
        },
      })

      el.querySelectorAll<HTMLElement>("[data-panel]").forEach((panel) => {
        const within = { containerAnimation: slide, trigger: panel }
        gsap.fromTo(
          panel.querySelector("[data-photo]"),
          { xPercent: -7 },
          { xPercent: 7, ease: "none", scrollTrigger: { ...within, start: "left right", end: "right left", scrub: true } },
        )
        gsap.fromTo(
          panel.querySelectorAll("[data-digit]"),
          { yPercent: 110 },
          { yPercent: 0, stagger: 0.12, ease: "power3.out", scrollTrigger: { ...within, start: "left 75%", end: "left 35%", scrub: true } },
        )
        gsap.fromTo(
          panel.querySelector("[data-reveal]"),
          { clipPath: "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { ...within, start: "left 70%", end: "left 25%", scrub: true } },
        )
        gsap.fromTo(
          panel.querySelector("[data-reveal-soft]"),
          { autoAlpha: 0, x: 30 },
          { autoAlpha: 1, x: 0, ease: "none", scrollTrigger: { ...within, start: "left 60%", end: "left 25%", scrub: true } },
        )
      })
      gsap.to(el.querySelector("[data-intro]"), {
        autoAlpha: 0,
        x: -80,
        ease: "none",
        scrollTrigger: { containerAnimation: slide, trigger: el.querySelector("[data-intro]"), start: "left -5%", end: "right -10%", scrub: true },
      })
    })

    mm.add("(max-width: 899px)", () => {
      el.querySelectorAll<HTMLElement>("[data-panel]").forEach((panel) => {
        gsap.from(panel, { autoAlpha: 0, y: 40, duration: 1, ease: "power3.out", scrollTrigger: { trigger: panel, start: "top 80%", once: true } })
      })
    })
  })

  return (
    <section ref={root} aria-labelledby="ship-title" className="relative z-10 overflow-hidden bg-paper text-ink">
      <div className="flex min-h-svh items-center py-24 md:h-svh md:py-0">
        <div data-track className="flex w-full flex-col gap-16 px-5 will-change-transform md:w-max md:flex-row md:items-center md:gap-[7vw] md:pr-[10vw] md:pl-[2.2vw]">
          <Intro net={net} />
          {STEPS.map((s, i) => (
            <Panel key={s.label} step={s} n={i + 1} />
          ))}
        </div>
      </div>
    </section>
  )
}
