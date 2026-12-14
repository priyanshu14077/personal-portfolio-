import { useEffect, useRef, useState } from "react"

/**
 * The story's spine. Every home section is a chapter of one engagement, read top to bottom:
 * the gap, the record, the engineer, the rule, the method, the kit, the log, the proof, the notes,
 * the engagement. `CHAPTERS` is the single ledger; sections tag themselves with `data-chapter`.
 */
export const CHAPTERS = {
  gap: { n: 1, name: "The gap" },
  record: { n: 2, name: "Field record" },
  engineer: { n: 3, name: "The engineer" },
  rule: { n: 4, name: "The rule" },
  method: { n: 5, name: "The method" },
  kit: { n: 6, name: "Field kit" },
  log: { n: 7, name: "Field log" },
  proof: { n: 8, name: "Proof" },
  notes: { n: 9, name: "Field notes" },
  engage: { n: 10, name: "Engagement" },
} as const

export type ChapterId = keyof typeof CHAPTERS
const TOTAL = Object.keys(CHAPTERS).length
const pad = (n: number) => String(n).padStart(2, "0")

/** "Ch. 03 — The engineer": the small mono line above a section's heading. */
export function ChapterMark({ id, className = "" }: { id: ChapterId; className?: string }) {
  const c = CHAPTERS[id]
  return (
    <p className={`text-[clamp(11px,0.85vw,13px)] tracking-[0.18em] uppercase ${className}`}>
      <span className="tabular-nums">Ch. {pad(c.n)}</span>
      <span aria-hidden className="mx-2 opacity-50">
        —
      </span>
      {c.name}
    </p>
  )
}

/** Props for a section root: tags it as a chapter so the rail can follow along. */
export const chapter = (id: ChapterId) => ({ "data-chapter": id })

/**
 * A quiet running head, fixed bottom-left: which chapter the reader is in and how far through the
 * story. Hidden over the hero and on phones; it changes chapter as a section crosses the middle.
 */
export function ChapterRail() {
  const [current, setCurrent] = useState<ChapterId | null>(null)
  const frame = useRef(0)

  useEffect(() => {
    // The chapter is the last one whose top has crossed the middle of the screen. Read on scroll,
    // once per frame: sections overlap where pinned scenes hand over, so intersection alone can't tell.
    const read = () => {
      frame.current = 0
      const mid = window.innerHeight / 2
      let found: ChapterId | null = null
      document.querySelectorAll<HTMLElement>("[data-chapter]").forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top <= mid && r.bottom > 0) found = el.dataset.chapter as ChapterId
      })
      setCurrent(found)
    }
    const onScroll = () => {
      if (!frame.current) frame.current = requestAnimationFrame(read)
    }
    read()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame.current)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])
  const c = current ? CHAPTERS[current] : null
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-5 left-[2.2vw] z-[90] flex items-center gap-3 text-[11px] tracking-[0.18em] uppercase mix-blend-difference transition-opacity duration-500 max-md:hidden"
      style={{ opacity: c ? 1 : 0, color: "#efebe2" }}
    >
      <span className="tabular-nums">
        {c ? pad(c.n) : "00"} / {pad(TOTAL)}
      </span>
      <span className="relative h-px w-16 bg-current/30">
        <span className="absolute inset-y-0 left-0 bg-current transition-[width] duration-700" style={{ width: `${((c?.n ?? 0) / TOTAL) * 100}%` }} />
      </span>
      <span>{c?.name}</span>
    </div>
  )
}
