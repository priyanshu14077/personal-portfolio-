import { useRef } from "react"

import { gsap, reducedMotion, useGsap } from "@/components/espresso/motion"

/**
 * Layered scroll parallax, after Osmo's "Parallax" resource (via 21st.dev).
 *
 * Changes from the original: it reuses the page's GSAP and Lenis instead of starting a second
 * smooth-scroll loop, and it only kills its own triggers on unmount (the original killed every
 * ScrollTrigger on the page). Layers are passed in, back to front; the title sits between them.
 */
export type ParallaxLayer = { src: string; alt?: string; /** How far it sinks while the section scrolls away, in % of its height. */ depth: number }

export function ParallaxComponent({
  layers,
  kicker,
  title,
  body,
  titleDepth = 12,
  titleAfter = 2,
  className = "",
}: {
  /** Back to front. */
  layers: ParallaxLayer[]
  kicker?: string
  title: React.ReactNode
  body?: React.ReactNode
  titleDepth?: number
  /** The title is drawn after this many layers, so the ones after it pass in front. */
  titleAfter?: number
  className?: string
}) {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    if (reducedMotion()) return
    const el = root.current!
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el.querySelector("[data-parallax-layers]"), start: "0% 0%", end: "100% 0%", scrub: 0 },
    })
    el.querySelectorAll<HTMLElement>("[data-parallax-layer]").forEach((layer, i) => {
      tl.to(layer, { yPercent: Number(layer.dataset.parallaxLayer) }, i === 0 ? 0 : "<")
    })
    // The copy rises line by line the first time it is reached (its own elements, so it never
    // fights the layer's scrubbed yPercent).
    gsap.from(el.querySelectorAll("[data-parallax-line]"), {
      y: 60,
      autoAlpha: 0,
      filter: "blur(10px)",
      duration: 1.5,
      stagger: 0.14,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 55%", once: true },
    })
  })

  const back = layers.slice(0, titleAfter)
  const front = layers.slice(titleAfter)
  const img = (l: ParallaxLayer, i: number) => (
    <img
      key={l.src}
      src={l.src}
      alt={l.alt ?? ""}
      loading={i === 0 ? "eager" : "lazy"}
      data-parallax-layer={l.depth}
      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom will-change-transform"
    />
  )

  return (
    <section ref={root} className={`relative isolate overflow-hidden bg-deep ${className}`}>
      <div className="relative h-[135svh] min-h-[760px]">
        <div data-parallax-layers className="absolute inset-0 overflow-hidden">
          {back.map(img)}
          {/* The copy lives in the sky, above the peak, so it never sits on the figure. */}
          <div data-parallax-layer={titleDepth} className="absolute inset-x-0 top-[15%] flex justify-center px-5 will-change-transform">
            <div className="max-w-[64rem] text-center">
              {kicker && (
                <p data-parallax-line className="text-[clamp(11px,0.9vw,13px)] tracking-[0.2em] text-paper/75 uppercase">
                  {kicker}
                </p>
              )}
              <h2
                data-parallax-line
                className="mt-4 font-display text-[clamp(2rem,4.2vw,4.6rem)] leading-[1.02] tracking-[-0.05em] text-paper [text-shadow:0_0.3vw_2.4vw_rgba(7, 10, 18,0.45)]"
              >
                {title}
              </h2>
              {body && (
                <p
                  data-parallax-line
                  className="mx-auto mt-5 max-w-[46ch] text-[clamp(14px,1.15vw,18px)] leading-relaxed text-paper/80 [text-shadow:0_0.2vw_1.6vw_rgba(7, 10, 18,0.6)]"
                >
                  {body}
                </p>
              )}
            </div>
          </div>
          {front.map((l, i) => img(l, i + back.length))}
        </div>
        {/* Soft edges: the hero's black melts into the sky, and the ground melts into the next section. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[26%] bg-[linear-gradient(180deg,#070a12_8%,rgba(7, 10, 18,0.6)_45%,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-[linear-gradient(0deg,#070a12_18%,rgba(7, 10, 18,0.65)_55%,transparent)]" />
      </div>
    </section>
  )
}
