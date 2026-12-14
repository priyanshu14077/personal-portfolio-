import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"

import { gsap, reducedMotion, RollText, SplitWords, useGsap } from "@/components/espresso/motion"
import { photos, type PhotoKey } from "@/data/photos"
import GlassFolder, { type ArtRecipe, type FolderFile } from "@/components/ui/glass-folder-cards"
import { caseStudies } from "@/data/field"
import { projects } from "@/data/projects"

// Five kinds of system, each shown with the build that proves it. Every project is also in the index below.
// `card` overrides the screenshot printed on the slide, when the app itself says more than the landing page.
const CHAPTERS: { kind: string; project: string; photo: PhotoKey; card?: { src: string; alt: string } }[] = [
  {
    kind: "Agents in production",
    project: "Proploy",
    photo: "agents",
    card: { src: "/projects/proploy/ask-sam.jpg", alt: "Proploy's Ask SAM: describe the problem, get a shortlist and a brief" },
  },
  { kind: "Document AI", project: "Veridoc", photo: "documents" },
  {
    kind: "Distributed systems",
    project: "Orqen",
    photo: "distributed",
    card: { src: "/projects/orqen/problems.jpg", alt: "Orqen's practice archive: ten problems by category and difficulty, each with its token budget and time limit" },
  },
  { kind: "Voice AI", project: "Riverline voice agent", photo: "voice" },
  { kind: "Fast storefronts", project: "Dunne", photo: "storefront" },
]

const slides = CHAPTERS.map((c) => {
  const p = projects.find((x) => x.title === c.project)
  if (!p) throw new Error(`No project called ${c.project} in data/projects.ts`)
  return { ...c, ...p }
})

const pad = (n: number) => String(n).padStart(2, "0")

export function BuildSlider() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLButtonElement>(null)
  const from = useRef<DOMRect | null>(null)
  const busy = useRef(false)
  const [index, setIndex] = useState(0)

  const next = useCallback(() => {
    if (busy.current) return
    busy.current = true
    from.current = thumb.current?.getBoundingClientRect() ?? null
    setIndex((i) => (i + 1) % slides.length)
  }, [])

  // Scroll: the slider starts as a band on the cream page and opens to full screen.
  useGsap(root, () => {
    if (reducedMotion()) return
    const s = stage.current!
    gsap.fromTo(
      s,
      { clipPath: "inset(30% 0% 30% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "top top", scrub: true } },
    )
    gsap.fromTo(
      s.querySelectorAll("[data-slide-img] img"),
      { scale: 1.3 },
      { scale: 1, ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "top top", scrub: true } },
    )
    gsap.from(s.querySelectorAll("[data-title] [data-word]"), {
      yPercent: 110,
      duration: 1.1,
      stagger: 0.05,
      ease: "expo.out",
      scrollTrigger: { trigger: s, start: "top 60%", once: true },
    })
  })

  // Slide change: the new photo opens out of the NEXT thumbnail, then the copy rises.
  useLayoutEffect(() => {
    const s = stage.current
    if (!s) return
    const layers = [...s.querySelectorAll<HTMLElement>("[data-slide-img]")]
    layers.forEach((l, i) => gsap.set(l, { zIndex: i === index ? 2 : 0 }))
    const copy = s.querySelectorAll("[data-copy]")
    const card = s.querySelector("[data-card]")
    const rect = from.current
    from.current = null
    if (reducedMotion() || !rect) {
      busy.current = false
      return
    }
    const c = s.getBoundingClientRect()
    const prev = layers[(index - 1 + layers.length) % layers.length]
    gsap.set(prev, { zIndex: 1 })
    const tl = gsap.timeline({ onComplete: () => void (busy.current = false) })
    tl.fromTo(
      layers[index],
      { clipPath: `inset(${rect.top - c.top}px ${c.right - rect.right}px ${c.bottom - rect.bottom}px ${rect.left - c.left}px)` },
      { clipPath: "inset(0px 0px 0px 0px)", duration: 1.2, ease: "expo.inOut" },
    )
      .fromTo(layers[index].querySelector("img"), { scale: 1.4 }, { scale: 1, duration: 1.6, ease: "expo.inOut" }, 0)
      .from(copy, { yPercent: 40, autoAlpha: 0, duration: 0.9, stagger: 0.07, ease: "expo.out" }, 0.55)
      .from(card, { y: 60, rotation: 9, autoAlpha: 0, duration: 1.1, ease: "expo.out" }, 0.6)
      .from(thumb.current, { autoAlpha: 0, scale: 0.85, duration: 0.6, ease: "power3.out" }, 0.9)
  }, [index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const r = stage.current?.getBoundingClientRect()
      if (!r || r.top > window.innerHeight / 2 || r.bottom < window.innerHeight / 2) return
      if (e.key === "ArrowRight") next()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [next])

  const slide = slides[index]
  const upcoming = slides[(index + 1) % slides.length]

  return (
    <section id="work" ref={root} aria-labelledby="work-title" className="relative z-10 bg-paper">
      <div
        ref={stage}
        role="region"
        aria-roledescription="carousel"
        aria-label="What I build"
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("a,button")) next()
        }}
        className="relative isolate h-svh min-h-[640px] cursor-e-resize overflow-hidden bg-navy text-paper select-none"
      >
        {slides.map((s, i) => (
          <div key={s.title} data-slide-img aria-hidden className="absolute inset-0 overflow-hidden" style={{ zIndex: i === 0 ? 2 : 0 }}>
            <img src={photos[s.photo].src} alt="" className="h-full w-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
          </div>
        ))}
        {/* The reference's own shade: dark roast from the left, so the copy always reads. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] bg-[linear-gradient(90deg,rgba(17, 26, 43,0.78)_0%,rgba(17, 26, 43,0.3)_55%,transparent_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-1/2 bg-gradient-to-t from-[rgba(17, 26, 43,0.7)] to-transparent" />

        <div className="relative z-[4] flex h-full flex-col justify-between px-5 pt-[88px] pb-8 sm:px-[2.2vw] sm:pt-[6vw] sm:pb-[2.2vw]">
          <div>
            <h2 id="work-title" data-title className="font-display text-[clamp(2.2rem,4vw,4.4rem)] leading-none tracking-[-0.05em]">
              <SplitWords text="What I Build" />
            </h2>
            <div key={slide.title} className="mt-[3vw]">
              <p data-copy className="text-[clamp(10px,0.8vw,12px)] tracking-[0.18em] text-paper/70 tabular-nums" aria-live="polite">
                {pad(index + 1)} / {pad(slides.length)}
              </p>
              <h3 data-copy className="mt-2 font-display text-[clamp(1.6rem,2.6vw,2.8rem)] leading-none tracking-[-0.045em]">
                {slide.kind}
              </h3>
              <p data-copy className="mt-3 text-[clamp(12px,0.95vw,14px)] text-paper/85">
                Best pick: <span className="text-sand">{slide.title}</span>
                {slide.meta ? `, ${slide.meta.toLowerCase()}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div key={slide.title + "-body"} className="max-w-[30rem] lg:max-w-[32vw]">
              <p data-copy className="text-[clamp(13px,1.05vw,16px)] leading-relaxed text-paper/80">
                {slide.description}
              </p>
              <ul data-copy className="mt-4 flex flex-wrap gap-1.5">
                {(slide.tags ?? []).map((t) => (
                  <li key={t} className="border border-paper/25 px-2 py-0.5 text-[11px] text-paper/80">
                    {t}
                  </li>
                ))}
              </ul>
              <div data-copy className="mt-5 flex flex-wrap gap-2">
                {slide.caseStudy && (
                  <a href={slide.caseStudy.href} className="roll bg-sand px-3.5 py-2 text-[13px] text-ink transition-colors hover:bg-paper">
                    <RollText text={slide.caseStudy.label} />
                  </a>
                )}
                {slide.link && (
                  <a
                    href={slide.link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="roll inline-flex items-center gap-1 border border-paper/30 px-3.5 py-2 text-[13px] transition-colors hover:border-sand hover:text-sand"
                  >
                    <RollText text={slide.link.label} />
                    <ArrowUpRight className="size-3.5" />
                  </a>
                )}
              </div>
              <p data-copy className="mt-6 text-[clamp(11px,0.85vw,13px)] text-paper/50">
                Click anywhere to open the next one.
              </p>
            </div>

            <button
              ref={thumb}
              type="button"
              onClick={next}
              aria-label={`Next: ${upcoming.kind}`}
              className="group relative hidden aspect-[4/3] w-[13vw] max-w-[220px] min-w-[150px] shrink-0 overflow-hidden sm:block"
            >
              <img
                src={photos[upcoming.photo].src}
                alt=""
                className="h-full w-full object-cover transition-transform duration-700 ease-film group-hover:scale-110"
              />
              <span className="absolute top-2 left-2 bg-paper px-1.5 py-0.5 text-[9px] tracking-[0.2em] text-ink">NEXT</span>
            </button>
          </div>
        </div>

        {/* The build itself, as a print laid on the photo */}
        <figure
          key={slide.title + "-card"}
          data-card
          className="absolute top-1/2 right-[6vw] z-[4] hidden w-[30vw] max-w-[520px] -translate-y-[60%] rotate-[3deg] bg-card p-[0.6vw] pb-[0.9vw] shadow-[0_3vh_6vh_-2vh_rgba(0, 0, 0,0.6)] lg:block"
        >
          <img
            src={slide.card?.src ?? slide.media}
            alt={slide.card?.alt ?? `${slide.title}, screenshot`}
            className="aspect-[16/9] w-full object-cover"
          />
          <figcaption className="mt-[0.6vw] flex justify-between text-[11px] text-ink/60">
            <span>{slide.title}</span>
            <span>{slide.caption ?? "Screenshot"}</span>
          </figcaption>
        </figure>

        <div aria-hidden className="absolute inset-x-0 bottom-0 z-[5] flex h-[2px] gap-px">
          {slides.map((s, i) => (
            <span key={s.title} className={`flex-1 transition-colors duration-500 ${i === index ? "bg-sand" : "bg-paper/15"}`} />
          ))}
        </div>
      </div>

      <ProjectIndex />
    </section>
  )
}

/** A project as a folder: its screenshots are the files; the live site and case study open from it. */
function filesFor(p: (typeof projects)[number]): FolderFile[] {
  const study = caseStudies.find((c) => c.name === p.title)
  const files: FolderFile[] = []
  if (p.link) files.push({ name: p.link.href.includes("github.com") ? "GitHub" : "Live site", meta: "open", image: p.media, href: p.link.href })
  for (const shot of study?.screenshots ?? []) {
    if (shot.src !== p.media) files.push({ name: shot.alt.split(":")[0].replace(/^An? /, ""), meta: "screen", image: shot.src, href: p.link?.href })
  }
  if (p.caseStudy) files.push({ name: "Case study", meta: "read", href: p.caseStudy.href })
  if (!files.length) files.push({ name: p.title, meta: p.caption?.toLowerCase() ?? "screen", image: p.media })
  return files
}

// The folders' own art is generated; this recipe keeps it in the espresso palette.
const ESPRESSO_ART: ArtRecipe = {
  style: "marble",
  colors: ["#070a12", "#111a2b", "#16213a", "#3a4d75", "#d6a84e", "#a9b7d0", "#efebe2"],
  scale: 0.7,
  warp: 3.4,
  angle: 0.6,
  gloss: 0.45,
  veins: 0.4,
}

export function ProjectIndex() {
  const root = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(300)

  useEffect(() => {
    const fit = () => setWidth(window.innerWidth < 640 ? Math.min(320, window.innerWidth - 40) : window.innerWidth < 1280 ? 290 : 320)
    fit()
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [])

  useGsap(root, () => {
    if (reducedMotion()) return
    gsap.from(root.current!.querySelectorAll("[data-word]"), {
      yPercent: 110,
      duration: 1.1,
      stagger: 0.05,
      ease: "expo.out",
      scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
    })
  })

  return (
    <div ref={root} id="every-build" className="relative scroll-mt-0 bg-deep px-5 py-[9vw] text-paper sm:px-[2.2vw]">
      {/* The reference's dotted desk, in sand. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 text-sand opacity-[0.12]"
        style={{ backgroundImage: "radial-gradient(currentColor 1.1px, transparent 1.4px)", backgroundSize: "22px 22px" }}
      />
      <div className="relative mx-auto flex max-w-[1240px] flex-col items-center text-center">
        <h3 className="font-display text-[clamp(2.2rem,4vw,4.4rem)] leading-none tracking-[-0.05em]">
          <SplitWords text="Every Build" />
        </h3>
        <p className="mt-4 text-[clamp(13px,1.1vw,17px)] text-paper/60">
          The full record: {projects.length} systems since 2025. Open a folder for the live link, the screens and the write-up.
        </p>
        <div className="mt-[max(48px,5vw)] grid grid-cols-1 justify-items-center gap-x-[max(32px,3vw)] gap-y-[max(28px,3vw)] md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p, i) => (
            <div key={p.title} className="flex flex-col items-center">
              <GlassFolder
                label={p.title}
                meta={p.meta}
                tone="dark"
                art={ESPRESSO_ART}
                seed={i * 7 + 3}
                image={p.media}
                files={filesFor(p)}
                action="none"
                labelPlacement={i % 3 === 1 ? "top-left" : "bottom-left"}
                appearDelay={(i % 3) * 140}
                width={width}
                style={{ fontFamily: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif' }}
              />
              <p className="mt-3 max-w-[34ch] text-[clamp(12px,0.9vw,14px)] leading-relaxed text-paper/55">
                {(p.tags ?? []).slice(0, 3).join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
