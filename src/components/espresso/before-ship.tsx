import { useRef } from "react"
import { ChapterMark } from "@/components/espresso/chapter"
import { Ship } from "lucide-react"

import { gsap, reducedMotion, useGsap } from "@/components/espresso/motion"
import { EditorialColumnShowcase, type ShowcaseSection } from "@/components/ui/editorial-column-showcase"

/** The four steps of an engagement. Every picture is a screenshot of the step happening in real work. */
const STEPS: (ShowcaseSection & { title: string; text: string })[] = [
  {
    id: "embed",
    labelTop: "The",
    labelBottom: "Embed",
    title: "Sit where the problem lives.",
    text: "Time with the people who do the work, before anyone opens an editor.",
    description: "Sit where the problem lives. Time with the people who do the work, before anyone opens an editor.",
    backgroundImage: "/projects/proploy/sam-chat.jpg",
    thumbnailImage: "/projects/proploy/sam-chat.jpg",
    alt: "Proploy's SAM asking a buyer follow-up questions about their team and tools",
  },
  {
    id: "spec",
    labelTop: "The",
    labelBottom: "Spec",
    title: "Write the workflow down.",
    text: "Their process becomes a spec with numbers in it, so done means something.",
    description: "Write the workflow down. Their process becomes a spec with numbers in it, so done means something.",
    backgroundImage: "/projects/proploy/brief.jpg",
    thumbnailImage: "/projects/proploy/decision-inputs.jpg",
    alt: "A generated brief: summary, objectives, requirements and a shortlist",
  },
  {
    id: "build",
    labelTop: "The",
    labelBottom: "Build",
    title: "Small steps, each one checked.",
    text: "Tests first where it matters, a real browser for every screen, a diff read before it lands.",
    description: "Small steps, each one checked. Tests first where it matters, a real browser for every screen, a diff read before it lands.",
    backgroundImage: "/projects/orqen/submit.jpg",
    thumbnailImage: "/projects/orqen/judge-completed.jpg",
    alt: "Orqen's editor: a problem statement beside the system prompt being written",
  },
  {
    id: "ship",
    labelTop: "The",
    labelBottom: "Ship",
    title: "And then, it runs.",
    text: "Live, monitored and measured. Every figure on this page comes from production, not a demo.",
    description: "And then, it runs. Live, monitored and measured. Every figure on this page comes from production, not a demo.",
    backgroundImage: "/projects/veridoc/shipments.jpg",
    thumbnailImage: "/projects/veridoc/shipments.jpg",
    alt: "Veridoc's shipments table, each one sorted by what needs a person",
  },
]

const pad = (n: number) => String(n).padStart(2, "0")

/** Phones: the columns would be a few pixels of type, so the same steps stack as plain cards. */
function StackedSteps() {
  return (
    <div className="px-5 py-24 md:hidden">
      <ChapterMark id="method" className="text-walnut" />
      <h2 id="ship-title" className="mt-3 font-display text-[clamp(2rem,9vw,2.6rem)] leading-[1.05] tracking-[-0.04em]">
        A deployment is never just a deploy.
      </h2>
      <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-walnut">Four moves, every engagement, all before the merge button.</p>
      <ol className="mt-12 grid gap-14">
        {STEPS.map((s, i) => (
          <li key={s.id} data-step>
            <div className="aspect-[16/10] overflow-hidden bg-navy">
              <img src={s.backgroundImage} alt={s.alt} loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
            </div>
            <p className="mt-5 text-[11px] tracking-[0.18em] text-walnut uppercase">
              {pad(i + 1)} · {s.labelTop} {s.labelBottom}
            </p>
            <h3 className="mt-2 font-display text-[1.5rem] leading-[1.15] tracking-[-0.03em]">{s.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-walnut">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function BeforeShip() {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    if (reducedMotion()) return
    root.current!.querySelectorAll<HTMLElement>("[data-step]").forEach((step) => {
      gsap.from(step, { autoAlpha: 0, y: 40, duration: 1, ease: "power3.out", scrollTrigger: { trigger: step, start: "top 85%", once: true } })
    })
  })

  return (
    <section ref={root} id="before-ship" aria-label="Before the Ship" className="relative z-10 bg-paper text-ink">
      <StackedSteps />
      <div className="max-md:hidden">
        <EditorialColumnShowcase
          brandName="Ch. 05 — The method"
          brandMark={<Ship className="h-full w-full" strokeWidth={1.6} aria-hidden />}
          taglineTop="Four moves, every engagement,"
          taglineBottom="all before the merge button."
          headlineTop="A deployment is"
          headlineBottom="never just a deploy."
          ctaLabel="Walk through it"
          scrollHintLabel="Next step"
          sections={STEPS}
        />
      </div>
    </section>
  )
}
