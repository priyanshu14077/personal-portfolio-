import { useEffect, useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { Link } from "react-router"

import { projects } from "@/data/projects"
import { BOOKING_URL, resume } from "@/data/resume"
import type { LuminaSlide } from "@/components/ui/lumina-interactive-list"
import { BEATS, CHAPTERS, clamp, TOTAL, WORKFLOW } from "./timeline"
import { BG } from "./palette"
import type { StoryWorld } from "./world"

const FADE = 0.16
/** Height of the bar above the scene; story.css uses the same figure. */
const BAR = 64

function ProjectLinks({ p, tabIndex }: { p: LuminaSlide; tabIndex?: number }) {
  return (
    <>
      {p.caseStudy && (
        <Link to={p.caseStudy.href} tabIndex={tabIndex} className="story-link">
          {p.caseStudy.label}
        </Link>
      )}
      {p.link && (
        <a href={p.link.href} target="_blank" rel="noreferrer" tabIndex={tabIndex} className="story-link">
          {p.link.label}
          <ArrowUpRight className="size-4" aria-hidden />
        </a>
      )}
    </>
  )
}

/**
 * The home page's scroll film. The scroll position picks a time on the story's timeline, the clay
 * world draws it, and the copy for that moment fades in as real HTML over the canvas.
 */
export function Story() {
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const beats = useRef<(HTMLDivElement | null)[]>([])
  const [chapter, setChapter] = useState(0)
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading")
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let world: StoryWorld | null = null
    let gone = false
    let [now, frame, last, slow] = [0, 0, 0, 0]
    let ratio = Math.min(devicePixelRatio, 1.75)

    const goal = () => {
      const el = root.current!
      const t = clamp((window.scrollY + BAR - el.offsetTop) / (el.offsetHeight - window.innerHeight + BAR)) * TOTAL
      if (!calm) return t
      // Reduced motion cuts from one settled shot to the next instead of flying between them.
      const past = BEATS.filter((b) => t >= b.from)
      const beat = past[past.length - 1]
      return beat ? clamp((beat.from + Math.min(beat.to, TOTAL)) / 2, 0, TOTAL) : 0
    }
    const draw = (t: number) => {
      const el = pin.current
      if (!el) return
      if (world) {
        const c = world.render(t, el.clientWidth, el.clientHeight)
        el.style.background = `radial-gradient(90% 80% at 45% 62%, color-mix(in srgb, ${c}, #fff 12%), ${c} 75%)`
      }
      BEATS.forEach((b, i) => {
        const node = beats.current[i]
        if (!node) return
        const o = clamp((t - b.from) / FADE) * clamp((b.to - t) / FADE)
        node.style.opacity = String(o)
        node.style.visibility = o > 0 ? "visible" : "hidden"
      })
      setChapter(CHAPTERS.filter((c) => t >= c.from).length - 1)
      setStarted(t > 0.3)
    }
    const tick = (time: number) => {
      const to = goal()
      // Eased by time, not by frame, so a slow device keeps up with the scroll.
      const gap = time - last
      last = time
      now = calm ? to : now + (to - now) * (1 - Math.exp(-Math.min(gap, 100) / 110))
      if (Math.abs(to - now) < 0.0015) now = to
      draw(now)
      // A machine that can't hold the frame rate gets fewer pixels, a step at a time.
      if (gap < 100) slow = gap > 24 ? slow + 1 : Math.max(0, slow - 2)
      if (slow > 24 && ratio > 0.8) {
        ratio = Math.max(0.8, ratio * 0.8)
        slow = 0
        world?.setQuality(ratio)
      }
      frame = now === to ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      frame ||= requestAnimationFrame(tick)
    }

    now = goal()
    draw(now)
    import("./world")
      .then((m) => m.createWorld(canvas.current!, wake))
      .then((w) => {
        if (gone) return w.dispose()
        world = w
        draw(now)
        setState("ready")
      })
      .catch((e: unknown) => {
        console.warn("The 3D story could not start; showing the plain page.", e)
        if (!gone) setState("failed")
      })
    window.addEventListener("scroll", wake, { passive: true })
    window.addEventListener("resize", wake)
    return () => {
      gone = true
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", wake)
      window.removeEventListener("resize", wake)
      world?.dispose()
    }
  }, [])

  const goTo = (at: number) => {
    const el = root.current!
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: el.offsetTop - BAR + (at / TOTAL) * (el.offsetHeight - window.innerHeight + BAR), behavior: calm ? "auto" : "smooth" })
  }

  const bar = (
    <header className="story-bar">
      <a href="#top" className="story-name">
        {resume.name}
      </a>
      {state !== "failed" && (
        <nav aria-label="Chapters" className="story-chapters">
          <b>{CHAPTERS[chapter].name}</b>
          <div>
            {CHAPTERS.map((c, i) => (
              <button key={c.name} type="button" aria-label={c.name} aria-current={i === chapter ? "step" : undefined} data-on={i <= chapter || undefined} onClick={() => goTo(c.at)}>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
      <nav aria-label="Site" className="story-pages">
        <Link to="/blog" className="story-wide">Blog</Link>
        <Link to="/now" className="story-wide">Now</Link>
        <Link to="/uses" className="story-wide">Uses</Link>
        <a href="#about" className="story-skip">
          Skip to details
        </a>
      </nav>
    </header>
  )

  if (state === "failed")
    return (
      <>
      {bar}
      <section id="top" aria-label="Introduction" className="px-5 py-[18vh] text-white sm:px-[5vw]" style={{ background: BG.red }}>
        <h1 className="story-title max-w-[14ch]">{BEATS[0].title}</h1>
        <p className="mt-6 max-w-[52ch] text-[19px] leading-relaxed">{BEATS[0].body}</p>
        <a href={BOOKING_URL} className="mt-8 inline-block bg-white px-6 py-4 font-semibold text-[var(--ink)]">
          Book a call
        </a>
      </section>
      </>
    )

  return (
    <>
    {bar}
    <section id="top" ref={root} aria-label="The story" style={{ height: `${(TOTAL + 1) * 100}vh` }} className="relative">
      <div ref={pin} className="story-stage" style={{ background: BG.red }}>
        <canvas ref={canvas} aria-hidden className={`absolute inset-0 size-full transition-opacity duration-700 ${state === "ready" ? "" : "opacity-0"}`} />

        {BEATS.map((b, i) => {
          const p = b.project === undefined ? null : projects[b.project]
          const Title = i === 0 ? "h1" : "h2"
          return (
            <div
              key={b.title}
              ref={(el) => {
                beats.current[i] = el
              }}
              className="story-beat"
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <Title className={b.hero ? "sr-only" : "story-title"}>
                <span>{b.title}</span>
              </Title>
              {b.body && !b.hero && (
                <p className={b.aside ? "story-body story-aside" : "story-body"}>
                  <span>{b.body}</span>
                </p>
              )}
              {b.aside && (
                <ol className="sr-only">
                  {WORKFLOW.map(([name, ...lines]) => (
                    <li key={name}>
                      {name}: {lines.join(" ")}
                    </li>
                  ))}
                </ol>
              )}
              {p && (
                <div className="story-card">
                  <p className="text-[14px] text-[var(--muted)]">
                    {p.meta}
                    {p.caption && " · illustrated"}
                  </p>
                  <p className="mt-1.5">{p.description}</p>
                  <p className="mt-2 text-[14px] text-[var(--muted)] story-wide">{p.tags?.join(" · ")}</p>
                  <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                    <ProjectLinks p={p} />
                  </p>
                </div>
              )}
              {b.hero && (
                <div className="story-hero">
                  <p>{b.body}</p>
                  <p>
                    <a href="#deployments">See projects</a>
                    <a href={BOOKING_URL} target="_blank" rel="noreferrer">
                      Book a call
                    </a>
                  </p>
                </div>
              )}
              {b.end && (
                <p className="story-cta">
                  <a href={BOOKING_URL} target="_blank" rel="noreferrer">
                    Book a call
                  </a>
                  <a href={`mailto:${resume.email}`}>{resume.email}</a>
                </p>
              )}
            </div>
          )
        })}

        <span className={`story-cue transition-opacity ${started ? "opacity-0" : ""}`}>{state === "ready" ? "Scroll to explore" : "Loading…"}</span>
      </div>
    </section>
    </>
  )
}
