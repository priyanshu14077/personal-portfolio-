import { useRef } from "react"
import { ChapterMark } from "@/components/espresso/chapter"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Link } from "react-router"

import { AiScene, type AiControls } from "@/components/espresso/ai-scene"
import { Corners, gsap, reducedMotion, RollText, SplitWords, useGsap } from "@/components/espresso/motion"
import { formatDate, posts, tagLabel } from "@/lib/blog"

export function Writing() {
  const root = useRef<HTMLElement>(null)
  const rail = useRef<HTMLOListElement>(null)
  const scroll = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" })
  const latest = posts.slice(0, 8)
  const stream = useRef<AiControls>({ enter: 0, progress: 0, step: 0 })

  useGsap(root, () => {
    if (reducedMotion()) return
    gsap.to(stream.current, { enter: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 90%", end: "top 30%", scrub: true } })
    gsap.to(stream.current, { progress: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } })
    const q = gsap.utils.selector(root.current!)
    gsap
      .timeline({ scrollTrigger: { trigger: root.current, start: "top 75%", once: true } })
      .from(q("[data-word]"), { yPercent: 110, duration: 1.1, stagger: 0.05, ease: "expo.out" })
      .from(q("[data-in]"), { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.08, ease: "power3.out" }, 0.2)
      .from(q("[data-card]"), { autoAlpha: 0, y: 70, rotation: 2, duration: 1.2, stagger: 0.09, ease: "expo.out" }, 0.25)
  })

  return (
    <section id="writing" ref={root} aria-labelledby="writing-title" className="relative z-10 bg-paper py-[9vw] text-ink">
      {/* Tokens streaming through four transformer layers, warming as they pass. */}
      <AiScene
        kind="tokens"
        controls={stream}
        label="Tokens streaming left to right through four transformer layers"
        className="pointer-events-none absolute top-[2vw] right-[11vw] h-[15vw] w-[32vw] max-md:hidden"
      />
      <div className="flex items-end justify-between gap-6 px-5 sm:px-[2.2vw]">
        <div>
          <ChapterMark id="notes" className="mb-4 text-walnut" />
          <h2 id="writing-title" className="font-display text-[clamp(2.2rem,4vw,4.4rem)] leading-none tracking-[-0.05em]">
            <SplitWords text="Field Notes" />
          </h2>
          <p data-in className="mt-4 max-w-[46ch] text-[clamp(13px,1.1vw,17px)] leading-relaxed text-walnut">
            Write-ups from the work: how each system is built, where it broke, and what production taught me.
          </p>
        </div>
        <div data-in className="flex gap-2">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => scroll(d)}
              aria-label={d < 0 ? "Previous notes" : "Next notes"}
              className="grid size-[max(36px,2.6vw)] place-items-center border border-ink/20 text-ink/70 transition-colors hover:border-ink hover:bg-ink hover:text-paper"
            >
              {d < 0 ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
            </button>
          ))}
        </div>
      </div>

      <ol
        ref={rail}
        data-lenis-prevent-wheel
        className="mt-[4vw] flex snap-x snap-mandatory gap-[2.4vw] overflow-x-auto px-5 pt-6 pb-10 [scrollbar-width:none] sm:px-[2.2vw] [&::-webkit-scrollbar]:hidden"
      >
        {latest.map((p) => (
          <li key={p.slug} data-card className="group relative w-[78vw] shrink-0 snap-start text-ink/60 sm:w-[24vw] sm:min-w-[300px]">
            <Corners className="[--gap:0.9vw]" />
            <Link
              to={`/blog/${p.slug}`}
              className="flex h-full flex-col gap-4 rounded-[2px] bg-card p-[max(14px,1.2vw)] text-ink shadow-[0_1.5vh_4vh_-1.5vh_rgba(17, 26, 43,0.35)] transition-transform duration-700 ease-film group-hover:-translate-y-2"
            >
              <div className="aspect-[16/10] overflow-hidden bg-paper-dim">
                {(p.coverImage ?? p.thumbnail) && (
                  <img
                    src={p.coverImage ?? p.thumbnail}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-1000 ease-film group-hover:scale-[1.06]"
                  />
                )}
              </div>
              <p className="flex justify-between gap-3 text-[10px] tracking-[0.12em] text-walnut uppercase">
                <span>/ {p.series ?? tagLabel(p.tags[0] ?? "notes")}</span>
                <time dateTime={p.date}>{formatDate(p.date)}</time>
              </p>
              <h3 className="font-display text-[clamp(17px,1.4vw,22px)] leading-snug tracking-[-0.03em]">{p.title}</h3>
              <p className="line-clamp-3 text-[clamp(12px,0.9vw,14px)] leading-relaxed text-walnut">{p.summary}</p>
              <p className="mt-auto text-[11px] text-walnut/80">{p.readingMinutes} min read</p>
            </Link>
          </li>
        ))}
      </ol>

      <div data-in className="mt-4 flex justify-center">
        <Link to="/blog" className="roll border border-ink/25 px-3.5 py-2 text-[12px] transition-colors hover:border-ink hover:bg-ink hover:text-paper">
          <RollText text="All field notes" />
        </Link>
      </div>
    </section>
  )
}
