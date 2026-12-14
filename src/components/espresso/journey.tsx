import { useRef } from "react"

import { ChapterMark } from "@/components/espresso/chapter"
import { AiScene, type AiControls } from "@/components/espresso/ai-scene"
import { gsap, reducedMotion, SplitWords, useGsap } from "@/components/espresso/motion"

export type Milestone = { year: string; when: string; title: string; text: string }

const GAP = 42 // vh between milestones on the track

export function Journey({ milestones, span }: { milestones: Milestone[]; span: string }) {
  const root = useRef<HTMLElement>(null)
  const n = milestones.length
  const commits = useRef<AiControls>({ enter: 0, progress: 0, step: 0 })

  useGsap(root, () => {
    const el = root.current!
    const q = gsap.utils.selector(el)
    if (reducedMotion()) {
      gsap.set(q("[data-row]"), { opacity: 1 })
      return
    }
    gsap.from(q("[data-word]"), { yPercent: 110, duration: 1.1, stagger: 0.05, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 70%", once: true } })

    // The commit graph grows in while the section rises to its pin.
    gsap.to(commits.current, { enter: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top top", scrub: true } })

    // Pinned: the track of milestones slides up past a fixed centre; each one is lit while it crosses it.
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: q("[data-stage]")[0],
        start: "top top",
        end: `+=${n * 60}%`,
        pin: true,
        scrub: 1,
        onUpdate: (self) => (commits.current.progress = self.progress),
      },
    })
    tl.fromTo(q("[data-track]"), { y: 0 }, { y: () => -(n - 1) * (window.innerHeight * GAP) / 100, duration: n - 1 }, 0)
    tl.fromTo(q("[data-fill]"), { scaleY: 0 }, { scaleY: 1, duration: n - 1 }, 0)
    q("[data-row]").forEach((row, i) => {
      const side = i % 2 ? 1 : -1
      tl.fromTo(row, { opacity: 0.12, x: side * 40 }, { opacity: 1, x: 0, duration: 0.45, ease: "power2.out" }, Math.max(0, i - 0.5))
      tl.fromTo(row.querySelector("[data-tick]"), { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power2.out" }, Math.max(0, i - 0.35))
      if (i < n - 1) tl.to(row, { opacity: 0.12, duration: 0.45, ease: "power2.in" }, i + 0.3)
    })
  })

  return (
    <section id="journey" ref={root} aria-labelledby="journey-title" className="relative z-10 bg-paper text-ink">
      <div data-stage className="relative h-svh min-h-[620px] overflow-hidden px-5 pt-[88px] sm:px-[2.2vw] sm:pt-[6vw]">
        <ChapterMark id="log" className="mb-4 text-walnut" />
        <div className="flex items-end justify-between gap-6">
          <h2 id="journey-title" className="font-display text-[clamp(2.2rem,4vw,4.4rem)] leading-none tracking-[-0.05em]">
            <SplitWords text="The Field Log" />
          </h2>
          <p className="text-[clamp(13px,1.4vw,20px)] text-walnut">{span}</p>
        </div>

        {/* The commit graph at the head of the line: lit up to the milestone on show. */}
        <AiScene
          kind="graph"
          controls={commits}
          label="A commit graph: a trunk of commits with branches that leave and merge back, lit as the timeline scrolls"
          className="pointer-events-none absolute top-[max(76px,5vw)] left-1/2 h-[19svh] w-[min(46vw,640px)] -translate-x-1/2 max-md:hidden"
        />

        {/* Centre line, its filled part, and the dot that rides its end */}
        <span aria-hidden className="absolute top-[26%] bottom-0 left-8 w-px bg-ink/15 md:left-1/2" />
        <span aria-hidden data-fill className="absolute top-[26%] bottom-[8%] left-8 w-px origin-top bg-ink md:left-1/2" />
        <span aria-hidden className="absolute bottom-[8%] left-8 size-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-ink md:left-1/2" />

        <ol data-track className="absolute inset-x-0 top-[44%]">
          {milestones.map((m, i) => {
            const right = i % 2 === 1
            return (
              <li
                key={m.year + m.title}
                data-row
                className="absolute inset-x-0 opacity-100"
                style={{ top: `${i * GAP}vh` }}
              >
                <span
                  aria-hidden
                  data-tick
                  className={`absolute top-[0.9em] left-8 h-px w-[3vw] min-w-6 bg-ink/70 ${right ? "origin-left md:left-1/2" : "origin-left md:right-1/2 md:left-auto md:origin-right"}`}
                />
                <div
                  className={
                    right
                      ? "pr-5 pl-16 md:ml-[50%] md:pl-[4.5vw]"
                      : "pr-5 pl-16 md:mr-[50%] md:pr-[4.5vw] md:pl-0 md:text-right"
                  }
                >
                  <p className="font-display text-[clamp(1.4rem,2.2vw,2.4rem)] leading-tight tracking-[-0.04em]">
                    {m.year} <span className="text-walnut">{m.when}</span>
                  </p>
                  <p className="mt-1.5 text-[clamp(10px,0.8vw,12px)] tracking-[0.14em] text-walnut uppercase">{m.title}</p>
                  <p className={`mt-3 max-w-[40ch] text-[clamp(13px,1vw,16px)] leading-relaxed text-walnut ${right ? "" : "md:ml-auto"}`}>{m.text}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
