import { useLayoutEffect, useRef, useState } from "react"

import { onIntro } from "@/components/espresso/loader"
import { LaptopScene, type LaptopControls } from "@/components/espresso/laptop-scene"
import { gsap, reducedMotion, RollText, ScrollTrigger, scrollToId, useGsap } from "@/components/espresso/motion"

type Props = { name: string; headline: [string, string]; intro: string }

// The reference's camera HUD (ISO, aperture, shutter) becomes the model's sampling controls.
// Moving the pointer across the hero dials them, like turning a lens ring.
const TEMPERATURE = ["0.0", "0.2", "0.4", "0.7", "1.0"]
const TOP_P = ["0.80", "0.90", "0.95", "1.00"]
const MAX_TOKENS = ["256", "1024", "4096", "8192"]

/** A value that rolls up or down to its new text, as on the reference's exposure readout. */
function useRoll() {
  const last = useRef(new Map<HTMLElement, number>())
  return (el: HTMLElement | null, index: number, text: string) => {
    if (!el) return
    const prev = last.current.get(el) ?? -1
    if (prev === index) return
    const up = index > prev
    last.current.set(el, index)
    gsap.killTweensOf(el)
    gsap
      .timeline()
      .to(el, { yPercent: up ? -100 : 100, duration: 0.14, ease: "power2.in" })
      .call(() => {
        el.textContent = text
      })
      .fromTo(el, { yPercent: up ? 100 : -100 }, { yPercent: 0, duration: 0.35, ease: "expo.out" })
  }
}

export function EspressoHero({ name, headline, intro }: Props) {
  const root = useRef<HTMLElement>(null)
  const [runs, setRuns] = useState(0)
  const roll = useRoll()
  const laptop = useRef<LaptopControls>({ scroll: 0, px: 0, py: 0, run: () => {}, open: () => {} })
  const ready = useRef({ intro: false, model: false })
  // The lid opens once both the loader has lifted and the model has arrived, whichever is later.
  const maybeOpen = () => ready.current.intro && ready.current.model && laptop.current.open()

  // Intro: each letter lights up over its ghost, then the scene and the HUD rise in.
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const q = gsap.utils.selector(el)
    gsap.set(q("[data-char]"), { opacity: 0 })
    gsap.set(q("[data-hud]"), { autoAlpha: 0, y: 16 })
    gsap.set(q("[data-scene]"), { opacity: 0 })
    return onIntro(() => {
      ready.current.intro = true
      maybeOpen()
      if (reducedMotion()) {
        gsap.set(q("[data-char]"), { opacity: 1 })
        gsap.set(q("[data-hud]"), { autoAlpha: 1, y: 0 })
        gsap.set(q("[data-scene]"), { opacity: 1 })
        return
      }
      gsap.to(q("[data-char]"), { opacity: 1, duration: 0.6, stagger: 0.055, ease: "power1.out" })
      gsap.to(q("[data-scene]"), { opacity: 1, duration: 1.2, ease: "power1.out" })
      gsap.to(q("[data-hud]"), { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, delay: 0.6, ease: "power3.out" })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Scroll: the hero pins while the wordmark shrinks into the nav logo and everything else lifts away.
  useGsap(root, () => {
    const el = root.current!
    const word = el.querySelector<HTMLElement>("[data-wordmark]")!
    const logo = document.querySelector<HTMLElement>("[data-logo]")
    if (!logo) return
    if (reducedMotion()) {
      gsap.set(logo, { opacity: 1 })
      return
    }
    const mm = gsap.matchMedia()
    mm.add("(min-width: 640px)", () => {
      // Measured without transforms, so a refresh mid-scroll lands on the same numbers.
      const target = () => {
        const range = document.createRange()
        range.selectNodeContents(logo)
        const t = range.getBoundingClientRect()
        const s = t.width / word.offsetWidth
        // Line centres meet, so the swap at the end of the scrub does not jump.
        return { x: t.left - word.offsetLeft, y: t.top + t.height / 2 - (word.offsetTop + (word.offsetHeight * s) / 2), s }
      }
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=85%",
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          // The laptop reads the raw progress and eases it itself, so it turns and folds with the scroll.
          onUpdate: (self) => (laptop.current.scroll = self.progress),
        },
      })
      tl.to(word, { x: () => target().x, y: () => target().y, scale: () => target().s, ease: "power2.inOut", duration: 1 }, 0)
        .to(el.querySelectorAll("[data-fade]"), { autoAlpha: 0, y: -60, ease: "power1.in", duration: 0.55, stagger: 0.04 }, 0)
        .to(el.querySelector("[data-scene]"), { yPercent: -10, ease: "none", duration: 1 }, 0)
        .to(el.querySelector("[data-glow]"), { opacity: 0.4, duration: 1 }, 0)
        .set(logo, { opacity: 1 }, 0.98)
        .set(word, { opacity: 0 }, 0.98)
    })
    mm.add("(max-width: 639px)", () => {
      gsap.set(logo, { opacity: 1 })
      ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom top", onUpdate: (self) => (laptop.current.scroll = self.progress) })
    })
  })

  // Pointer: the needle follows, the sampling values roll, the laptop tilts towards the pointer.
  const onMove = (e: React.PointerEvent) => {
    if (reducedMotion()) return
    const el = root.current!
    const x = Math.min(0.999, Math.max(0, e.clientX / window.innerWidth))
    const y = Math.min(0.999, Math.max(0, e.clientY / window.innerHeight))
    laptop.current.px = x * 2 - 1
    laptop.current.py = y * 2 - 1
    gsap.to(el.querySelector("[data-needle]"), { xPercent: Math.max(-50, Math.min(50, (y - x) * 90)), duration: 0.6, ease: "power3.out" })
    const t = Math.floor(x * TEMPERATURE.length)
    const p = Math.floor(y * TOP_P.length)
    const m = Math.floor(((x + y) / 2) * MAX_TOKENS.length)
    roll(el.querySelector("[data-temp]"), t, TEMPERATURE[t])
    roll(el.querySelector("[data-topp]"), p, TOP_P[p])
    roll(el.querySelector("[data-max]"), m, MAX_TOKENS[m])
  }

  const run = () => {
    setRuns((n) => n + 1)
    laptop.current.run()
  }

  return (
    <section
      id="top"
      ref={root}
      onPointerMove={onMove}
      className="relative isolate z-10 flex h-svh min-h-[640px] flex-col overflow-hidden bg-deep px-5 pt-[88px] pb-8 text-paper sm:px-[2.2vw] sm:pt-[6.4vw]"
    >
      <div
        data-glow
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_55%_at_50%_100%,rgba(104,71,53,0.32),transparent_72%)]"
      />

      {/* "Classic Laptop" by Arrangemonk (Poly Haven, CC0): it opens after the loader, tilts with the
          pointer, and turns and folds shut as the hero scrolls away. */}
      <div data-scene className="absolute inset-x-0 top-[22%] bottom-[2%] -z-[5] max-lg:top-[16%] max-lg:bottom-[34%]">
        <button type="button" onClick={run} aria-label="Run the agent on the laptop" className="absolute inset-[18%_34%] cursor-pointer max-lg:inset-[10%_14%]" />
        <LaptopScene
          controls={laptop}
          className="pointer-events-none h-full w-full"
          onReady={() => {
            ready.current.model = true
            maybeOpen()
          }}
        />
      </div>

      <h1
        data-wordmark
        aria-label={name}
        className="pointer-events-none relative mx-auto w-fit origin-top-left text-center font-display text-[clamp(2.6rem,9.6vw,11rem)] leading-[0.86] font-semibold tracking-[-0.048em] whitespace-nowrap uppercase will-change-transform"
      >
        <span aria-hidden className="text-paper/[0.08]">
          {name}
        </span>
        <span aria-hidden className="absolute inset-0">
          {[...name].map((ch, i) => (
            <span key={i} data-char>
              {ch}
            </span>
          ))}
        </span>
      </h1>

      <div className="pointer-events-none relative mt-8 flex flex-1 flex-col justify-end gap-10 lg:mt-0 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-end lg:gap-[3vw]">
        {/* HUD */}
        <div data-fade className="pointer-events-auto order-3 w-full max-w-[17rem] lg:order-1 lg:max-w-[16vw] lg:min-w-[15rem]">
          <div data-hud aria-hidden className="relative h-4">
            <div className="flex h-full items-end justify-between">
              {Array.from({ length: 13 }, (_, i) => (
                <span key={i} className={i % 6 === 0 ? "h-full w-px bg-paper/50" : "h-2/3 w-px bg-paper/25"} />
              ))}
            </div>
            <span className="absolute inset-x-0 -top-0.5 flex justify-center">
              <span data-needle className="block h-5 w-px bg-sand" />
            </span>
          </div>
          <div data-hud aria-hidden className="mt-1.5 flex justify-between text-[10px] text-paper/35">
            <span>−2</span>
            <span>0</span>
            <span>+2</span>
          </div>
          <dl data-hud className="mt-5 flex justify-between gap-4 text-[clamp(11px,0.9vw,13px)] tracking-[0.1em] uppercase">
            {[
              { k: "Temp", ref: "data-temp", v: "0.2" },
              { k: "Top_p", ref: "data-topp", v: "0.95" },
              { k: "Max", ref: "data-max", v: "4096" },
            ].map((r) => (
              <div key={r.k}>
                <dt className="text-paper/40">{r.k}</dt>
                <dd className="mt-1 h-[1.3em] overflow-hidden text-paper tabular-nums">
                  <span className="block" {...{ [r.ref]: "" }}>
                    {r.v}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <p data-hud className="mt-4 text-[clamp(11px,0.9vw,13px)] leading-relaxed text-paper/45">
            Move the pointer to tilt it, click the laptop to run the agent.
            {runs > 0 && <span className="text-sand"> {String(runs).padStart(2, "0")} runs.</span>}
          </p>
        </div>

        {/* Keeps the middle column free; the 3D laptop sits behind, across the whole hero. */}
        <div aria-hidden className="order-1 h-[34svh] lg:order-2 lg:h-auto lg:w-[30vw]" />

        {/* Tagline */}
        <div data-fade className="pointer-events-auto order-2 max-w-[26rem] lg:order-3 lg:max-w-[24vw]">
          <p data-hud className="font-display text-[clamp(1.5rem,2.3vw,2.4rem)] leading-[1.05] tracking-[-0.04em]">
            {headline[0]} <span className="text-sand">{headline[1]}</span>
          </p>
          <p data-hud className="mt-4 text-[clamp(14px,1.1vw,17px)] leading-relaxed text-paper/70">
            {intro}
          </p>
          <a
            data-hud
            href="#work"
            onClick={(e) => {
              e.preventDefault()
              scrollToId("work")
            }}
            className="roll mt-6 inline-flex border border-paper/30 px-[max(12px,0.9vw)] py-[max(7px,0.55vw)] text-[clamp(12px,0.95vw,14px)] text-paper transition-colors duration-300 hover:border-sand hover:bg-sand hover:text-ink"
          >
            <RollText text="See the work" />
          </a>
        </div>
      </div>
    </section>
  )
}
