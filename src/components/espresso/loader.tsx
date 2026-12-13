import { useLayoutEffect, useRef, useState } from "react"

import { gsap, reducedMotion, stopScroll } from "@/components/espresso/motion"
import { photos } from "@/data/photos"

export const INTRO_EVENT = "ep:intro"
let introDone = false

/** Calls `fn` when the loader has lifted, or right away if it already has. */
export function onIntro(fn: () => void) {
  if (introDone) {
    fn()
    return () => {}
  }
  window.addEventListener(INTRO_EVENT, fn, { once: true })
  return () => window.removeEventListener(INTRO_EVENT, fn)
}

function whenReady() {
  const hero = new Promise<void>((resolve) => {
    const img = new Image()
    img.onload = img.onerror = () => resolve()
    img.src = photos.desk.src
  })
  const min = new Promise((r) => setTimeout(r, 900))
  const max = new Promise((r) => setTimeout(r, 3000))
  return Promise.race([Promise.all([document.fonts.ready, hero, min]), max])
}

/** Full-screen dark cover with the reference's square-wave grid; lifts once fonts and the hero photo are in. */
export function Loader() {
  const ref = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    stopScroll(true)
    let cancelled = false
    whenReady().then(() => {
      if (cancelled) return
      // The intro starts while the cover is still fading, so the name lights up as it appears.
      const start = () => {
        introDone = true
        window.dispatchEvent(new Event(INTRO_EVENT))
      }
      const finish = () => {
        stopScroll(false)
        setGone(true)
      }
      if (reducedMotion()) {
        start()
        return finish()
      }
      gsap
        .timeline({ onComplete: finish })
        .to(el.querySelector("[data-grid]"), { autoAlpha: 0, scale: 0.8, duration: 0.45, ease: "power2.in" })
        .to(el, { autoAlpha: 0, duration: 0.75, ease: "power3.inOut" }, "-=0.1")
        .add(start, "-=0.5")
    })
    return () => {
      cancelled = true
      stopScroll(false)
    }
  }, [])

  if (gone) return null
  return (
    <div ref={ref} role="status" aria-label="Loading" className="fixed inset-0 z-[200] grid place-items-center bg-deep">
      <div data-grid className="flex flex-col items-center gap-5">
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              className="ep-wave size-2 bg-sand"
              style={{ animationDelay: `${((i % 3) + Math.floor(i / 3)) * 0.12}s` }}
            />
          ))}
        </div>
        <span className="text-[11px] tracking-[0.2em] text-paper/45 uppercase">Loading</span>
      </div>
    </div>
  )
}
