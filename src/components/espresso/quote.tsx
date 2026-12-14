import { useRef } from "react"

import { ChapterMark } from "@/components/espresso/chapter"
import { gsap, reducedMotion, useGsap } from "@/components/espresso/motion"
import EdgeBlurMarqueeHero from "@/components/ui/edge-blur-marquee-hero"
import { screenRows } from "@/data/screens"

/** The principle, set over three rows of real screenshots that melt at the edges. Its words darken one by one as it scrolls. */
export function EspressoQuote({ text }: { text: string }) {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    if (reducedMotion()) return
    gsap.fromTo(
      root.current!.querySelectorAll("[data-w]"),
      { color: "rgba(22, 33, 58, 0.16)" },
      {
        color: "rgba(22, 33, 58, 1)",
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: root.current, start: "top 75%", end: "center 40%", scrub: true },
      },
    )
  })

  return (
    <section ref={root} aria-label="The rule" className="relative z-10 h-svh min-h-[640px] bg-paper text-ink">
      <EdgeBlurMarqueeHero
        rowImages={screenRows}
        speed={30}
        cardWidth={384}
        cardHeight={216}
        phoneCardWidth={200}
        phoneCardHeight={112}
        radius={10}
        backdropWidth={62}
        backdropHeight={58}
        backdropOpacity={90}
        contentWidth={1000}
        background="#efebe2"
        backdropColor="#efebe2"
      >
        <ChapterMark id="rule" className="mb-6 text-walnut" />
        <p className="font-display text-[clamp(1.6rem,3.2vw,3.6rem)] leading-[1.06] tracking-[-0.045em] text-ink">
          {text.split(" ").map((w, i) => (
            <span key={i} data-w>
              {w}{" "}
            </span>
          ))}
        </p>
      </EdgeBlurMarqueeHero>
    </section>
  )
}
