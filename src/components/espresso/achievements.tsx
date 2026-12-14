import { useRef } from "react"

import { ChapterMark } from "@/components/espresso/chapter"
import { AiScene, type AiControls } from "@/components/espresso/ai-scene"
import { gsap, reducedMotion, RollText, useGsap } from "@/components/espresso/motion"
import { photos, type PhotoKey } from "@/data/photos"

export type Achievement = {
  value: string
  title: string
  text: string
  /** Photo that fills the numerals. */
  fill: PhotoKey
  link?: { label: string; href: string }
}

/** Big numerals cut out of a photo; each character sits in a mask so it can roll in and out. */
function Numerals({ value, fill, index }: { value: string; fill: PhotoKey; index: number }) {
  const chars = [...value]
  return (
    <span
      data-num={index}
      aria-hidden
      className="absolute right-0 bottom-0 flex font-display leading-[0.8] font-semibold tracking-[-0.06em]"
      style={{
        fontSize: `clamp(5rem, ${(60 / Math.max(3, chars.length)).toFixed(1)}vw, 19rem)`,
      }}
    >
      {chars.map((ch, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.04em]">
          <span
            data-ch
            className="inline-block"
            style={{
              backgroundImage: `url(${photos[fill].src})`,
              backgroundSize: `${chars.length * 100}% 120%`,
              backgroundPosition: `${chars.length > 1 ? (i / (chars.length - 1)) * 100 : 50}% 50%`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              filter: "contrast(1.15) saturate(1.1)",
            }}
          >
            {ch}
          </span>
        </span>
      ))}
    </span>
  )
}

export function Achievements({ items }: { items: Achievement[] }) {
  const root = useRef<HTMLElement>(null)
  const space = useRef<AiControls>({ enter: 0, progress: 0, step: 0 })
  const n = items.length

  useGsap(root, () => {
    const el = root.current!
    const q = gsap.utils.selector(el)
    const nums = q("[data-num]")
    const texts = q("[data-text]")
    const counters = q("[data-count]")

    texts.forEach((t, i) => gsap.set(t, { autoAlpha: i === 0 ? 1 : 0, y: 0 }))
    counters.forEach((c, i) => gsap.set(c, { yPercent: i === 0 ? 0 : 100 }))

    // Numerals are a pure function of the timeline's time f (0 … n-1): figure i rolls in over
    // [i-1+0.2, i-1+0.65] and out over [i, i+0.35], each character a little after the one before.
    const chars = nums.map((num) => [...num.querySelectorAll<HTMLElement>("[data-ch]")])
    const easeIn = gsap.parseEase("power2.in")
    const easeOut = gsap.parseEase("power3.out")
    const clamp = gsap.utils.clamp(0, 1)
    const draw = (f: number) => {
      chars.forEach((list, i) =>
        list.forEach((ch, j) => {
          const lag = j * 0.04
          const enter = i === 0 ? 1 : easeOut(clamp((f - (i - 1) - 0.2 - lag) / 0.45))
          const leave = i === n - 1 ? 0 : easeIn(clamp((f - i - lag) / 0.35))
          gsap.set(ch, { yPercent: 130 * (1 - enter) - 130 * leave })
        }),
      )
    }
    draw(0)

    // The first figure rises out of a clip once: a different property from the roll, so they never fight.
    if (!reducedMotion())
      gsap.fromTo(
        nums[0],
        { clipPath: "inset(100% 0% 0% 0%)", y: 60 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          y: 0,
          duration: 1.3,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 60%", once: true },
        },
      )

    // The embedding space gathers while the section rises; it regroups for every figure.
    gsap.to(space.current, { enter: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top top", scrub: true } })

    // Pinned, one timeline unit per step; snap points sit on whole units, where every step has settled.
    // Kept under reduced motion, or only the first figure would ever show.
    const tl = gsap.timeline({
      onUpdate: () => {
        draw(tl.time())
        space.current.step = Math.round(tl.time())
        space.current.progress = tl.progress()
      },
      scrollTrigger: {
        trigger: el,
        start: "top top",
        end: `+=${(n - 1) * 90}%`,
        pin: true,
        scrub: 1,
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.25, max: 0.7 }, ease: "power2.inOut", delay: 0.05 },
      },
    })
    for (let i = 1; i < n; i++) {
      const at = i - 1
      tl.to(texts[i - 1], { autoAlpha: 0, y: -30, duration: 0.3, ease: "power2.in" }, at)
        .fromTo(texts[i], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out" }, at + 0.3)
        .to(counters[i - 1], { yPercent: -100, duration: 0.4, ease: "power2.inOut" }, at + 0.15)
        .fromTo(counters[i], { yPercent: 100 }, { yPercent: 0, duration: 0.4, ease: "power2.inOut" }, at + 0.15)
    }
    tl.set({}, {}, n - 1)
  })

  return (
    <section ref={root} aria-labelledby="proof-title" className="relative z-10 overflow-hidden bg-paper text-ink">
      <div className="relative flex h-svh min-h-[620px] flex-col justify-between px-5 pt-[88px] pb-[3vw] sm:px-[2.2vw] sm:pt-[6vw]">
        {/* An embedding space above the figures: its points regroup, and one cluster lights, for every result. */}
        <AiScene
          kind="cloud"
          controls={space}
          label="A cloud of embedding points that regroups into new clusters for every figure"
          className="pointer-events-none absolute top-[9%] right-[2.2vw] h-[46%] w-[min(44vw,620px)] max-md:hidden"
        />
        <div className="flex items-baseline justify-between">
          <h2 id="proof-title" className="text-[clamp(11px,0.9vw,13px)] tracking-[0.2em] text-walnut uppercase">
            <ChapterMark id="proof" className="text-walnut" />
            <span className="sr-only">Measured in production</span>
          </h2>
          <p aria-hidden className="flex text-[clamp(11px,0.9vw,13px)] text-walnut tabular-nums">
            <span className="relative inline-block h-[1.3em] w-[2ch] overflow-hidden">
              {items.map((_, i) => (
                <span key={i} data-count className="absolute inset-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
              ))}
            </span>
            <span>&nbsp;/ {String(n).padStart(2, "0")}</span>
          </p>
        </div>

        <div className="relative grid flex-1 items-end gap-8 md:grid-cols-[minmax(0,32vw)_1fr]">
          <div className="relative min-h-[260px] self-center">
            {items.map((a) => (
              <div key={a.title} data-text className="absolute inset-x-0 top-1/2 -translate-y-1/2">
                <h3 className="font-display text-[clamp(1.6rem,2.6vw,2.8rem)] leading-[1.1] tracking-[-0.045em]">
                  {a.value} {a.title}
                </h3>
                <p className="mt-4 max-w-[38ch] text-[clamp(13px,1.1vw,17px)] leading-relaxed text-walnut">{a.text}</p>
                {a.link && (
                  <a
                    href={a.link.href}
                    className="roll mt-6 inline-flex border border-ink/25 px-3 py-1.5 text-[12px] transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    <RollText text={a.link.label} />
                  </a>
                )}
              </div>
            ))}
          </div>
          <div className="relative h-[min(52vh,22vw)] min-h-[140px]">
            {items.map((a, i) => (
              <Numerals key={a.title} value={a.value} fill={a.fill} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
