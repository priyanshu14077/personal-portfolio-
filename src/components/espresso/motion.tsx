import { useEffect, useLayoutEffect, type DependencyList, type RefObject } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Runs GSAP setup scoped to an element; every tween and ScrollTrigger it makes is reverted on unmount. */
export function useGsap(scope: RefObject<HTMLElement | null>, setup: (self: gsap.Context) => void, deps: DependencyList = []) {
  useLayoutEffect(() => {
    if (!scope.current) return
    const ctx = gsap.context(setup, scope.current)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

let lenis: Lenis | null = null

/** Scrolls smoothly to a section; falls back to the browser when smooth scroll is off. */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" })
}

let scrollLocked = false

/** Locks scrolling (during the loader). Remembered, so it also applies to a Lenis created afterwards. */
export function stopScroll(stop: boolean) {
  scrollLocked = stop
  document.documentElement.style.overflow = stop ? "hidden" : ""
  if (stop) lenis?.stop()
  else lenis?.start()
}

/** Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger and the scroll never disagree. */
export function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 })
    if (scrollLocked) lenis.stop()
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (time: number) => lenis?.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis?.destroy()
      lenis = null
    }
  }, [])
}

/** Splits text into rolling characters for `.roll` hover labels. */
export function RollText({ text }: { text: string }) {
  return (
    <span aria-label={text} className="inline-flex whitespace-pre">
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden className="roll-char" style={{ ["--i" as string]: i }}>
          <span>
            <span>{ch}</span>
            <span>{ch}</span>
          </span>
        </span>
      ))}
    </span>
  )
}

/** Four viewfinder corner ticks; `inset` puts them inside the frame instead of a gap outside it. */
export function Corners({ inset = false, className = "" }: { inset?: boolean; className?: string }) {
  return (
    <span aria-hidden className={`ep-corners pointer-events-none absolute inset-0 ${inset ? "inset" : ""} ${className}`}>
      <i />
      <i />
      <i />
      <i />
    </span>
  )
}

/** Wraps each word in a mask so lines can rise into place. */
export function SplitWords({ text, className = "" }: { text: string; className?: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-top">
          <span data-word className={`inline-block will-change-transform ${className}`}>
            {w}
            {" "}
          </span>
        </span>
      ))}
    </>
  )
}
