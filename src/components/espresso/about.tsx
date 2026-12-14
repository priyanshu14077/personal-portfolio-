import { useRef } from "react"

import { ChapterMark } from "@/components/espresso/chapter"
import { gsap, reducedMotion, SplitWords, useGsap } from "@/components/espresso/motion"
import { AiScene, type AiControls } from "@/components/espresso/ai-scene"

type Props = {
  title: [string, string]
  paragraphs: string[]
  facts: { label: string; value: string }[]
}

export function EspressoAbout({ title, paragraphs, facts }: Props) {
  const link = useRef<AiControls>({ enter: 0, progress: 0, step: 0 })
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    if (reducedMotion()) return
    const el = root.current!
    const q = gsap.utils.selector(el)

    // Entrance, once: headline words rise out of their masks, then copy and facts follow.
    const intro = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 75%", once: true } })
    intro
      .from(q("[data-word]"), { yPercent: 110, duration: 1.1, stagger: 0.04, ease: "expo.out" })
      .from(q("[data-in]"), { autoAlpha: 0, y: 16, duration: 1, stagger: 0.1, ease: "power3.out" }, 0.25)

    // The client and the engineer slide together and their link draws while the section arrives.
    gsap.to(link.current, { enter: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top 20%", scrub: true } })
    gsap.to(link.current, { progress: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } })

    // Leaving: the content sinks and dims while the cream section rises over it.
    gsap.fromTo(
      q("[data-content]"),
      { yPercent: 0, opacity: 1 },
      { yPercent: 55, opacity: 0.6, ease: "none", scrollTrigger: { trigger: el, start: "bottom bottom", end: "bottom top", scrub: true } },
    )
  })

  return (
    <section
      id="about"
      ref={root}
      aria-labelledby="about-title"
      className="relative isolate z-[5] overflow-hidden bg-deep px-5 py-28 text-paper sm:px-[2.2vw] sm:py-[10vw]"
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_55%_at_50%_100%,rgba(58, 77, 117,0.32),transparent_72%)]" />
      {/* One centred column: the print, the headline, the copy, then the facts in a row. */}
      <div data-content className="mx-auto flex max-w-[1100px] flex-col items-center text-center">
        <AiScene
          kind="bridge"
          tone="dark"
          controls={link}
          label="Two connected shapes, a client and an engineer, passing work back and forth along three arcs"
          className="mb-[max(24px,2vw)] aspect-[16/8] w-[min(92vw,760px)]"
        />

        <ChapterMark id="engineer" className="mb-5 text-sand" />
        <h2 id="about-title" className="font-display text-[clamp(2.4rem,5vw,5.4rem)] leading-[0.95] tracking-[-0.05em]">
          <SplitWords text={title[0]} />
          <br />
          <SplitWords text={title[1]} />
        </h2>
        {paragraphs.map((p, i) => (
          <p
            key={i}
            data-in
            className={`mt-6 max-w-[60ch] leading-relaxed ${i === 0 ? "text-[clamp(16px,1.4vw,21px)] text-sand" : "text-[clamp(14px,1.1vw,17px)] text-paper/70"}`}
          >
            {p}
          </p>
        ))}
        <dl className="mt-[max(48px,4.5vw)] grid w-full grid-cols-2 gap-x-[2vw] lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} data-in className="border-t border-paper/15 px-2 py-4">
              <dt className="text-[clamp(11px,0.9vw,13px)] text-sand">{f.label}</dt>
              <dd className="mt-1.5 text-[clamp(12px,0.95vw,14px)] leading-snug text-paper">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
