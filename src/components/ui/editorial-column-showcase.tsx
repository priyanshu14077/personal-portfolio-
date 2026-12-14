import * as React from "react"
import { useReducedMotion } from "framer-motion"

/**
 * Editorial Column Showcase, adapted from the 21st.dev component of the same name.
 *
 * A stage split into equal columns. Hovering a column wipes its picture up from the bottom of
 * that column only; clicking one opens it full-bleed with its label, description and a round
 * preview of the next column, which moves on. Escape, the arrows and a click on the backdrop
 * navigate. Changes from the original: colours come from the site tokens (paper, ink, deep, sand),
 * the type is the site's display face, the scrim is heavier because the pictures are light
 * screenshots, and the round preview shows the step it leads to rather than the current one.
 */

/** Top of the overlay chrome: clear of the site's fixed nav (about 72px) on short stages. */
const CHROME_TOP = "max(5.4%, 84px)"

/** The hover card, in percent of the stage: top and bottom insets, and the gap to each column edge. */
const CARD = { top: 40, bottom: 29, gutter: 1.2 }

/** One stage unit. Everything is sized in units of the stage's width, but never so large that the
    648 × 407 composition stops fitting the stage's height (407 / 648 = 0.628, so 1.592 = 1 / 0.628). */
const u = (n: number) => `calc(${n} * var(--u))`

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ")
}

export interface ShowcaseSection {
  id: string
  labelTop: string
  labelBottom: string
  description: string
  backgroundImage: string
  thumbnailImage: string
  /** Read out for the full-bleed picture; the columns themselves are buttons with labels. */
  alt?: string
  objectPosition?: string
}

export interface EditorialColumnShowcaseProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  brandName: string
  brandMark?: React.ReactNode
  taglineTop?: string
  taglineBottom?: string
  headlineTop: string
  headlineBottom: string
  ctaLabel?: string
  scrollHintLabel?: string
  sections: ShowcaseSection[]
  activeId?: string | null
  defaultActiveId?: string | null
  onActiveChange?: (id: string | null) => void
  showCustomCursor?: boolean
}

function DiagonalArrowIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={style} aria-hidden="true">
      <path d="M3.5 3.5L12.5 12.5M12.5 12.5V5.2M12.5 12.5H5.2" stroke="currentColor" strokeWidth="1.35" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  )
}

function AsteriskCursorSvg({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={style} aria-hidden="true">
      <g fill="currentColor">
        <rect x="12.1" y="2.5" width="3.8" height="23" rx="0.4" />
        <rect x="12.1" y="2.5" width="3.8" height="23" rx="0.4" transform="rotate(60 14 14)" />
        <rect x="12.1" y="2.5" width="3.8" height="23" rx="0.4" transform="rotate(120 14 14)" />
      </g>
    </svg>
  )
}

export const EditorialColumnShowcase = React.forwardRef<HTMLElement, EditorialColumnShowcaseProps>(function EditorialColumnShowcase(
  {
    brandName,
    brandMark,
    taglineTop,
    taglineBottom,
    headlineTop,
    headlineBottom,
    ctaLabel = "Explore",
    scrollHintLabel = "Next",
    sections,
    activeId: controlledActiveId,
    defaultActiveId = null,
    onActiveChange,
    showCustomCursor = true,
    className,
    ...rest
  },
  forwardedRef,
) {
  const prefersReducedMotion = useReducedMotion()

  const [mounted, setMounted] = React.useState(false)
  const [uncontrolledActiveId, setUncontrolledActiveId] = React.useState<string | null>(defaultActiveId)
  const [hoveredId, setHoveredId] = React.useState<string | null>(null)
  const [leavingId, setLeavingId] = React.useState<string | null>(null)
  const [cursorPos, setCursorPos] = React.useState({ x: -100, y: -100, visible: false })
  const [cursorPressed, setCursorPressed] = React.useState(false)

  const stageRef = React.useRef<HTMLElement | null>(null)
  const leaveTimerRef = React.useRef<number | null>(null)

  const setMergedRef = React.useCallback(
    (node: HTMLElement | null) => {
      stageRef.current = node
      if (typeof forwardedRef === "function") forwardedRef(node)
      else if (forwardedRef) forwardedRef.current = node
    },
    [forwardedRef],
  )

  const activeId = controlledActiveId !== undefined ? controlledActiveId : uncontrolledActiveId

  const updateActiveId = React.useCallback(
    (nextId: string | null) => {
      if (controlledActiveId === undefined) setUncontrolledActiveId(nextId)
      onActiveChange?.(nextId)
    },
    [controlledActiveId, onActiveChange],
  )

  // Assemble the overlay once the section is first on screen, not on page load far above it.
  React.useEffect(() => {
    const el = stageRef.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setMounted(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setMounted(true)
        io.disconnect()
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  React.useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current)
    }
  }, [])

  const colCount = sections.length
  const activeIndex = sections.findIndex((s) => s.id === activeId)
  const activeSection = activeIndex >= 0 ? sections[activeIndex] : null
  const nextSection = activeIndex >= 0 ? sections[(activeIndex + 1) % colCount] : null
  const isExpanded = activeSection !== null

  const getNextSectionId = React.useCallback((currentIdx: number) => sections[(currentIdx + 1) % colCount].id, [sections, colCount])

  const handleColumnEnter = React.useCallback(
    (id: string) => {
      if (isExpanded) return
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current)
      if (hoveredId && hoveredId !== id) {
        setLeavingId(hoveredId)
        leaveTimerRef.current = window.setTimeout(() => setLeavingId(null), 620)
      }
      setHoveredId(id)
    },
    [isExpanded, hoveredId],
  )

  const handleGridLeave = React.useCallback(() => {
    if (isExpanded) return
    if (hoveredId) {
      setLeavingId(hoveredId)
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current)
      leaveTimerRef.current = window.setTimeout(() => setLeavingId(null), 620)
    }
    setHoveredId(null)
  }, [isExpanded, hoveredId])

  const handleSelectSection = React.useCallback(
    (id: string) => {
      updateActiveId(id)
      setHoveredId(id)
      setLeavingId(null)
    },
    [updateActiveId],
  )

  const handleCollapse = React.useCallback(() => updateActiveId(null), [updateActiveId])

  const handleExploreClick = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      handleSelectSection(activeSection ? getNextSectionId(activeIndex) : sections[0].id)
    },
    [activeSection, activeIndex, sections, handleSelectSection, getNextSectionId],
  )

  const handleNextStory = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (activeIndex >= 0) handleSelectSection(getNextSectionId(activeIndex))
    },
    [activeIndex, handleSelectSection, getNextSectionId],
  )

  React.useEffect(() => {
    if (!isExpanded) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") updateActiveId(null)
      else if (e.key === "ArrowRight") handleSelectSection(getNextSectionId(activeIndex))
      else if (e.key === "ArrowLeft") handleSelectSection(sections[(activeIndex + colCount - 1) % colCount].id)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isExpanded, activeIndex, colCount, sections, updateActiveId, handleSelectSection, getNextSectionId])

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!showCustomCursor || e.pointerType !== "mouse" || !stageRef.current) return
      const rect = stageRef.current.getBoundingClientRect()
      setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, visible: true })
    },
    [showCustomCursor],
  )

  const handlePointerLeave = React.useCallback(() => {
    setCursorPos((prev) => ({ ...prev, visible: false }))
    setCursorPressed(false)
    handleGridLeave()
  }, [handleGridLeave])

  /* The card a column's picture sits in while it is only hovered: inside its column, below the
     heading and above the title, so the picture never runs under the type or past the stage. */
  const card = (idx: number) => {
    const colWidth = 100 / colCount
    const left = idx * colWidth + CARD.gutter
    const right = (colCount - 1 - idx) * colWidth + CARD.gutter
    return { left, right, width: colWidth - CARD.gutter * 2 }
  }

  const getClipPath = (idx: number, id: string): string => {
    const { left, right } = card(idx)
    if (activeId === id) return "inset(0% 0% 0% 0%)"
    if (hoveredId === id && !activeId) return `inset(${CARD.top}% ${right}% ${CARD.bottom}% ${left}%)`
    if (leavingId === id && !activeId) return `inset(${CARD.top}% ${right}% ${100 - CARD.top}% ${left}%)`
    return `inset(${100 - CARD.bottom}% ${right}% ${CARD.bottom}% ${left}%)`
  }

  /* While a picture is in its card, it is scaled down to cover the card whole (centred), rather than
     showing whichever strip of the full-width picture happens to sit behind the column. */
  const cardFit = (idx: number): string => {
    const { left, width } = card(idx)
    const scale = (100 - CARD.top - CARD.bottom) / 100
    const x = left + width / 2 - scale * 50
    return `translate(${x}%, ${CARD.top}%) scale(${scale})`
  }

  const dur = prefersReducedMotion ? "0.01ms" : undefined

  return (
    <section
      ref={setMergedRef}
      className={cn("relative w-full overflow-hidden bg-paper text-ink select-none", showCustomCursor && "md:cursor-none", className)}
      style={{ containerType: "size", height: "min(62.8vw, 100svh)", minHeight: 520, fontFamily: "var(--font-display)" }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={() => setCursorPressed(true)}
      onPointerUp={() => setCursorPressed(false)}
      {...rest}
    >
      <div className="absolute inset-0" style={{ ["--u" as string]: "min(1cqw, 1.592cqh)" }}>
      {/* Full-bleed pictures, each clipped to its own column until opened */}
      {sections.map((section, idx) => {
        const isActive = activeId === section.id
        const isHovered = !isExpanded && hoveredId === section.id
        return (
          <div
            key={section.id}
            aria-hidden={!isActive}
            className={cn("pointer-events-none absolute inset-0 overflow-hidden will-change-[clip-path]", isActive ? "z-[3]" : isHovered ? "z-[2]" : "z-[1]")}
            style={{ clipPath: getClipPath(idx, section.id), transition: `clip-path ${dur ?? "720ms"} cubic-bezier(0.76, 0, 0.24, 1)` }}
          >
            <img
              src={section.backgroundImage}
              alt={isActive ? (section.alt ?? "") : ""}
              loading="lazy"
              decoding="async"
              className="block h-full w-full origin-top-left object-cover"
              style={{
                objectPosition: section.objectPosition ?? "center top",
                transform: isActive ? "none" : cardFit(idx),
                transition: `transform ${dur ?? "720ms"} cubic-bezier(0.76, 0, 0.24, 1)`,
              }}
            />
          </div>
        )
      })}

      {/* Scrim: the pictures are light screenshots, so the open state needs a real floor under the type */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[4]"
        style={{
          background: "linear-gradient(180deg, rgba(7,10,18,0.9) 0%, rgba(7,10,18,0.66) 38%, rgba(7,10,18,0.7) 62%, rgba(7,10,18,0.92) 100%)",
          opacity: isExpanded ? 1 : 0,
          transition: `opacity ${dur ?? "550ms"} ease`,
        }}
      />

      {/* Column dividers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5]" style={{ opacity: isExpanded ? 0 : 1, transition: `opacity ${dur ?? "420ms"} ease` }}>
        {sections.slice(1).map((section, i) => (
          <div key={section.id} className="absolute top-0 bottom-0 w-px bg-ink/15" style={{ left: `${((i + 1) * 100) / colCount}%` }} />
        ))}
      </div>

      {/* Column hit areas */}
      {!isExpanded && (
        <div className="absolute inset-0 z-[10] grid" style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}>
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onMouseEnter={() => handleColumnEnter(section.id)}
              onFocus={() => handleColumnEnter(section.id)}
              onClick={() => handleSelectSection(section.id)}
              aria-label={`Open ${section.labelTop} ${section.labelBottom}`}
              className="relative h-full w-full cursor-[inherit] border-0 bg-transparent text-left outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-inset"
            />
          ))}
        </div>
      )}

      {/* Open state: a click anywhere outside the controls returns to the columns */}
      {isExpanded && (
        <button
          type="button"
          onClick={handleCollapse}
          aria-label="Back to all steps"
          className="absolute inset-0 z-[18] cursor-[inherit] border-0 bg-transparent p-0"
        />
      )}

      {/* Top chrome */}
      <header className={cn("pointer-events-none absolute inset-0 z-[20] transition-colors duration-500", isExpanded && "text-paper")}>
        <button
          type="button"
          onClick={handleCollapse}
          aria-label={`${brandName}: all steps`}
          className="pointer-events-auto absolute inline-flex cursor-[inherit] items-center border-0 bg-transparent p-0 text-current"
          style={{
            left: "2.78%",
            top: CHROME_TOP,
            gap: u(0.72),
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(6px)",
            transition: `opacity ${dur ?? "600ms"} ease 80ms, transform ${dur ?? "600ms"} cubic-bezier(0.22, 1, 0.36, 1) 80ms`,
          }}
        >
          {brandMark && (
            <span className="inline-flex shrink-0 text-amber" style={{ width: u(1.85), height: u(1.85) }}>
              {brandMark}
            </span>
          )}
          <span style={{ fontSize: u(1.46), fontWeight: 500, letterSpacing: "-0.01em", lineHeight: 1 }}>{brandName}</span>
        </button>

        {taglineTop && (
          <p
            className="absolute m-0 opacity-80"
            style={{
              left: "27.01%",
              top: CHROME_TOP,
              fontSize: u(1.32),
              lineHeight: 1.28,
              letterSpacing: "-0.005em",
              opacity: mounted ? 0.8 : 0,
              transform: mounted ? "translateY(0)" : "translateY(6px)",
              transition: `opacity ${dur ?? "600ms"} ease 140ms, transform ${dur ?? "600ms"} cubic-bezier(0.22, 1, 0.36, 1) 140ms`,
            }}
          >
            {taglineTop}
            <br />
            {taglineBottom}
          </p>
        )}

        <div className="absolute" style={{ left: "52.78%", top: CHROME_TOP, width: "44%" }}>
          <h2 className="m-0 font-display uppercase" style={{ fontSize: u(3.92), fontWeight: 400, lineHeight: 1.08, letterSpacing: "-0.01em" }}>
            {[headlineTop, headlineBottom].map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <span
                  className="block"
                  style={{
                    opacity: mounted ? 1 : 0,
                    transform: mounted ? "translateY(0)" : "translateY(24%)",
                    transition: `opacity ${dur ?? "700ms"} ease ${120 + i * 120}ms, transform ${dur ?? "750ms"} cubic-bezier(0.22, 1, 0.36, 1) ${120 + i * 120}ms`,
                  }}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleExploreClick}
          className={cn(
            "pointer-events-auto absolute inline-flex cursor-[inherit] items-center justify-center rounded-full border whitespace-nowrap uppercase transition-colors duration-300",
            isExpanded ? "border-paper bg-paper text-deep hover:border-sand hover:bg-sand" : "border-ink bg-transparent text-ink hover:bg-ink hover:text-paper",
          )}
          style={{
            left: "52.62%",
            top: `calc(${CHROME_TOP} + ${u(10.6)})`,
            height: u(2.95),
            minWidth: u(14.55),
            padding: `0 ${u(1.45)}`,
            fontFamily: "var(--font-mono)",
            fontSize: u(0.98),
            letterSpacing: "0.06em",
            opacity: mounted ? 1 : 0,
            transform: mounted ? "scaleX(1)" : "scaleX(0.45)",
            transformOrigin: "left center",
            transition: `background-color 350ms ease, border-color 350ms ease, color 350ms ease, opacity ${dur ?? "550ms"} ease 320ms, transform ${dur ?? "650ms"} cubic-bezier(0.22, 1, 0.36, 1) 320ms`,
          }}
        >
          {isExpanded ? scrollHintLabel : ctaLabel}
        </button>
      </header>

      {/* Idle column titles */}
      <div className="pointer-events-none absolute inset-0 z-[15]" aria-hidden="true">
        {sections.map((section, idx) => (
          <div
            key={section.id}
            className={"absolute font-display uppercase text-ink"}
            style={{
              left: `${(idx * 100) / colCount + 2.78}%`,
              bottom: "max(6.14%, 64px)",
              fontSize: u(2.68),
              lineHeight: 1.1,
              letterSpacing: "-0.005em",
              opacity: mounted && !isExpanded ? 1 : 0,
              transform: mounted && !isExpanded ? "translateY(0)" : "translateY(14px)",
              transition: `color 400ms ease, opacity ${dur ?? "500ms"} ease ${isExpanded ? 0 : 180 + idx * 70}ms, transform ${dur ?? "620ms"} cubic-bezier(0.22, 1, 0.36, 1) ${isExpanded ? 0 : 180 + idx * 70}ms`,
            }}
          >
            <div className="opacity-60" style={{ fontFamily: "var(--font-mono)", fontSize: u(0.9), letterSpacing: "0.1em", marginBottom: u(0.6) }}>
              {String(idx + 1).padStart(2, "0")}
            </div>
            <div>{section.labelTop}</div>
            <div>{section.labelBottom}</div>
          </div>
        ))}
      </div>

      {/* Open: title, bottom left */}
      <div
        aria-live="polite"
        className="pointer-events-none absolute z-[22] font-display text-paper uppercase"
        style={{
          left: "2.78%",
          bottom: "max(6.14%, 64px)",
          fontSize: u(3.02),
          lineHeight: 1.1,
          letterSpacing: "-0.005em",
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? "translateY(0)" : "translateY(16px)",
          transition: `opacity ${dur ?? "550ms"} ease 160ms, transform ${dur ?? "650ms"} cubic-bezier(0.22, 1, 0.36, 1) 160ms`,
        }}
      >
        {activeSection && (
          <>
            <div className="text-amber" style={{ fontFamily: "var(--font-mono)", fontSize: u(0.95), letterSpacing: "0.1em", marginBottom: u(0.7) }}>
              {String(activeIndex + 1).padStart(2, "0")} / {String(colCount).padStart(2, "0")}
            </div>
            <div>{activeSection.labelTop}</div>
            <div>{activeSection.labelBottom}</div>
          </>
        )}
      </div>

      {/* Open: description */}
      <p
        className="pointer-events-none absolute z-[22] m-0 text-paper"
        style={{
          left: "52.1%",
          bottom: "max(6.4%, 64px)",
          width: "26%",
          fontSize: u(1.24),
          lineHeight: 1.45,
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? "translateY(0)" : "translateY(14px)",
          transition: `opacity ${dur ?? "550ms"} ease 220ms, transform ${dur ?? "650ms"} cubic-bezier(0.22, 1, 0.36, 1) 220ms`,
        }}
      >
        {activeSection ? activeSection.description : ""}
      </p>

      {/* Open: round preview of the next step */}
      <button
        type="button"
        onClick={handleNextStory}
        tabIndex={isExpanded ? 0 : -1}
        aria-label={nextSection ? `Next: ${nextSection.labelTop} ${nextSection.labelBottom}` : "Next"}
        className={cn("group absolute z-[25] cursor-[inherit] rounded-full border-0 bg-transparent p-0", isExpanded ? "pointer-events-auto" : "pointer-events-none")}
        style={{
          left: "69.5%",
          top: "39.2%",
          width: u(17.8),
          height: u(17.8),
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? "scale(1)" : "scale(0.76)",
          transition: `opacity ${dur ?? "520ms"} ease 180ms, transform ${dur ?? "680ms"} cubic-bezier(0.22, 1, 0.36, 1) 180ms`,
        }}
      >
        <div className="h-full w-full overflow-hidden rounded-full bg-navy shadow-[0_12px_32px_rgba(7,10,18,0.45)] ring-1 ring-paper/20">
          {nextSection && (
            <img
              src={nextSection.thumbnailImage}
              alt=""
              className="block h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
            />
          )}
        </div>
        <span
          aria-hidden="true"
          className="absolute right-[1%] bottom-[2%] flex items-center justify-center rounded-full bg-amber text-deep shadow-md transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:scale-105"
          style={{ width: u(4.35), height: u(4.35) }}
        >
          <DiagonalArrowIcon style={{ width: u(1.55), height: u(1.55) }} />
        </span>
      </button>

      {/* Open: next link, bottom right */}
      <button
        type="button"
        onClick={handleNextStory}
        tabIndex={isExpanded ? 0 : -1}
        className={cn(
          "group absolute z-[25] inline-flex cursor-[inherit] items-center border-0 bg-transparent p-0 text-paper",
          isExpanded ? "pointer-events-auto" : "pointer-events-none",
        )}
        style={{
          right: "2.78%",
          bottom: "max(6.4%, 64px)",
          gap: u(0.45),
          fontSize: u(1.24),
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? "translateY(0)" : "translateY(10px)",
          transition: `opacity ${dur ?? "500ms"} ease 260ms, transform ${dur ?? "600ms"} cubic-bezier(0.22, 1, 0.36, 1) 260ms`,
        }}
      >
        <span>{nextSection ? `${nextSection.labelTop} ${nextSection.labelBottom}`.toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : scrollHintLabel}</span>
        <DiagonalArrowIcon className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" style={{ width: u(1.05), height: u(1.05) }} />
      </button>

      {/* Asterisk cursor */}
      {showCustomCursor && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-0 left-0 z-[50] hidden will-change-transform md:block",
            isExpanded || hoveredId ? "text-amber" : "text-ink",
          )}
          style={{
            width: u(2.95),
            height: u(2.95),
            opacity: cursorPos.visible ? 1 : 0,
            transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0) translate(-50%, -50%)`,
            transition: "opacity 180ms ease",
          }}
        >
          <div
            className="h-full w-full"
            style={{
              transform: cursorPressed ? "scale(0.84) rotate(60deg)" : hoveredId || isExpanded ? "scale(1.04) rotate(30deg)" : "scale(1) rotate(0deg)",
              transition: `transform ${dur ?? "280ms"} cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <AsteriskCursorSvg className="h-full w-full" />
          </div>
        </div>
      )}
      </div>
    </section>
  )
})

export default EditorialColumnShowcase
