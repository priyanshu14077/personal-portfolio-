import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { BookOpen, Home, Layers, Route, User, type LucideIcon } from "lucide-react"

import { onIntro } from "@/components/espresso/loader"
import { gsap, reducedMotion, RollText, scrollToId } from "@/components/espresso/motion"
import { photos } from "@/data/photos"
import { BOOKING_URL } from "@/data/resume"
import { cn } from "@/lib/utils"

type Stop = { id: string; label: string; icon: LucideIcon }

const STOPS: Stop[] = [
  { id: "top", label: "Home", icon: Home },
  { id: "work", label: "Field record", icon: Layers },
  { id: "about", label: "The engineer", icon: User },
  { id: "journey", label: "Field log", icon: Route },
  { id: "writing", label: "Field notes", icon: BookOpen },
]

/** Which stop the reader is on: the last section whose top has passed the upper third of the screen. */
function useActiveStop() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight / 3
      let current = 0
      STOPS.forEach(({ id }, i) => {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = i
      })
      setActive(current)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return active
}

export function EspressoNav({ name }: { name: string }) {
  const active = useActiveStop()
  const [hover, setHover] = useState<number | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLAnchorElement | null)[]>([])
  const indicator = useRef<HTMLSpanElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const shown = hover ?? active

  // Hidden until the loader lifts, then drops in.
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const parts = el.querySelectorAll("[data-nav-in]")
    gsap.set(parts, { autoAlpha: 0, y: -14 })
    return onIntro(() =>
      gsap.to(parts, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, delay: reducedMotion() ? 0 : 0.9, ease: "power3.out" }),
    )
  }, [])

  // The photo square follows the hovered item, or the section you are in.
  useLayoutEffect(() => {
    const target = items.current[shown]
    if (!target || !indicator.current) return
    gsap.to(indicator.current, { x: target.offsetLeft, duration: reducedMotion() ? 0 : 0.6, ease: "power3.out" })
    if (label.current) {
      gsap.to(label.current, {
        x: target.offsetLeft + target.offsetWidth / 2,
        autoAlpha: hover === null ? 0 : 1,
        duration: reducedMotion() ? 0 : 0.45,
        ease: "power3.out",
      })
    }
  }, [shown, hover])

  return (
    <div ref={root}>
      {/* The hero's wordmark shrinks into this spot; difference blending keeps it readable on cream and on dark. */}
      <a
        data-logo
        href="#top"
        onClick={(e) => {
          e.preventDefault()
          scrollToId("top")
        }}
        className="fixed top-0 left-0 z-50 flex h-[60px] items-center px-5 font-display text-[clamp(14px,1.25vw,18px)] font-semibold tracking-[-0.03em] text-paper uppercase opacity-0 mix-blend-difference sm:h-[68px] sm:px-[2.2vw]"
      >
        {name}
      </a>

      <nav
        aria-label="Sections"
        className="fixed top-3 right-4 z-50 flex items-stretch gap-[0.35vw] sm:top-[1.1vw] sm:right-auto sm:left-1/2 sm:-translate-x-1/2"
      >
        <div
          data-nav-in
          onMouseLeave={() => setHover(null)}
          className="relative flex items-center border border-white/50 bg-paper/80 p-[max(4px,0.4vw)] shadow-[0_0.8vw_2.4vw_rgba(7, 10, 18,0.22)] backdrop-blur-md"
        >
          <span
            ref={indicator}
            aria-hidden
            className="absolute top-[max(4px,0.4vw)] left-0 size-9 overflow-hidden bg-navy sm:size-[max(36px,2.6vw)]"
          >
            <img src={photos.desk.src} alt="" className="h-full w-full scale-150 object-cover opacity-60" />
          </span>
          {STOPS.map(({ id, label: text, icon: Icon }, i) => (
            <a
              key={id}
              ref={(el) => {
                items.current[i] = el
              }}
              href={`#${id}`}
              aria-label={text}
              aria-current={active === i ? "location" : undefined}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={(e) => {
                e.preventDefault()
                scrollToId(id)
              }}
              className={cn(
                "relative grid size-9 place-items-center transition-colors duration-300 sm:size-[max(36px,2.6vw)]",
                shown === i ? "text-paper" : "text-ink/65 hover:text-ink",
              )}
            >
              <Icon className="size-[15px]" strokeWidth={1.6} />
            </a>
          ))}
          <span
            ref={label}
            aria-hidden
            className="pointer-events-none invisible absolute top-full left-0 mt-2 -translate-x-1/2 bg-paper/90 px-2 py-1 text-[11px] whitespace-nowrap text-ink opacity-0 shadow-[0_6px_18px_rgba(7, 10, 18,0.25)]"
          >
            {STOPS[shown].label}
          </span>
        </div>
        <a
          data-nav-in
          href={BOOKING_URL}
          target="_blank"
          rel="noreferrer"
          className="roll hidden items-center border border-white/50 bg-paper/80 px-[max(14px,1.2vw)] text-[clamp(12px,0.95vw,14px)] text-ink shadow-[0_0.8vw_2.4vw_rgba(7, 10, 18,0.22)] backdrop-blur-md transition-colors hover:bg-paper sm:flex"
        >
          <RollText text="Book a call" />
        </a>
      </nav>
    </div>
  )
}

export { STOPS }
