import { useEffect, useRef, useState } from "react"
import { ChapterMark } from "@/components/espresso/chapter"
import { Link } from "react-router"
import { Check, Copy } from "lucide-react"

import { LaptopScene, type LaptopControls } from "@/components/espresso/laptop-scene"
import { gsap, reducedMotion, RollText, ScrollTrigger, scrollToId, useGsap } from "@/components/espresso/motion"
import { STOPS } from "@/components/espresso/nav"
import { now } from "@/data/personal"
import { BOOKING_URL } from "@/data/resume"

/** The time where I am, so a visitor knows whether a reply can come today. */
function LocalTime() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(t)
  }, [])
  return <>{now.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" })} IST</>
}

type Props = { name: string; email: string; location: string; title: string; links: { label: string; url: string }[] }

/**
 * Fixed underneath the page; a transparent spacer at the end of the page lets the content lift off it
 * like a curtain. Everything above must sit on `relative z-10` with a background.
 */
export function EspressoFooter({ name, email, location, title, links }: Props) {
  const spacer = useRef<HTMLDivElement>(null)
  const foot = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)
  // The footer is fixed underneath the whole page, so it is always "on screen"; mount the 3D scene
  // only while the page has actually lifted off it.
  const [uncovered, setUncovered] = useState(false)
  const laptop = useRef<LaptopControls>({ scroll: 0, px: 0, py: 0, run: () => {}, open: () => {} })
  const building = now.find((n) => n.label === "Building")
  const follow = links.filter((l) => l.url !== BOOKING_URL)

  const copy = async () => {
    await navigator.clipboard.writeText(email).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  useGsap(spacer, () => {
    ScrollTrigger.create({ trigger: spacer.current, start: "top bottom", end: "bottom top", onToggle: (self) => setUncovered(self.isActive) })
    if (reducedMotion() || !foot.current) return
    gsap.fromTo(
      foot.current.querySelectorAll("[data-in]"),
      { y: 90, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        stagger: 0.05,
        ease: "power2.out",
        scrollTrigger: { trigger: spacer.current, start: "top bottom", end: "bottom bottom", scrub: 1 },
      },
    )
  })

  return (
    <>
      <div ref={spacer} aria-hidden className="pointer-events-none relative h-svh min-h-[640px]" />
      <footer
        ref={foot}
        id="contact"
        onPointerMove={(e) => {
          laptop.current.px = (e.clientX / window.innerWidth) * 2 - 1
          laptop.current.py = (e.clientY / window.innerHeight) * 2 - 1
        }} className="fixed inset-x-0 bottom-0 z-0 flex h-svh min-h-[640px] flex-col bg-night px-5 pt-[88px] pb-6 text-paper sm:px-[2.2vw] sm:pt-[6vw]">
        <div className="grid min-h-0 flex-1 gap-12 lg:grid-cols-2">
          {/* Left: the laptop again, idling, plus what I am building right now */}
          <div className="relative hidden min-h-0 flex-col lg:flex">
            <div data-in className="relative min-h-0 flex-1">
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_45%_at_50%_60%,rgba(58, 77, 117,0.35),transparent_75%)]" />
              {uncovered && <LaptopScene variant="footer" controls={laptop} className="pointer-events-none absolute inset-0" />}
              <button
                type="button"
                onClick={() => laptop.current.run()}
                aria-label="Run the agent on the laptop"
                className="absolute inset-[18%_20%] cursor-pointer"
              />
            </div>
            {building && (
              <div data-in className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-t border-paper/10 pt-4">
                <p className="text-[clamp(11px,0.9vw,13px)] text-sand">Now building</p>
                <p className="text-[clamp(12px,0.95vw,14px)] leading-relaxed text-paper/80">
                  {building.text}{" "}
                  <Link to="/now" className="text-sand underline decoration-sand/40 underline-offset-4 hover:decoration-sand">
                    What else is on
                  </Link>
                </p>
                <p className="text-[clamp(11px,0.9vw,13px)] text-sand">Local time</p>
                <p className="text-[clamp(12px,0.95vw,14px)] text-paper/80">
                  {location} · <LocalTime /> · click the laptop to run the agent
                </p>
              </div>
            )}
          </div>
          <div className="max-w-[34rem] lg:max-w-[36vw]">
            <div data-in>
              <ChapterMark id="engage" className="mb-4 text-sand" />
            </div>
            <h2 data-in className="font-display text-[clamp(2.4rem,4vw,4.4rem)] leading-none tracking-[-0.05em]">
              Start an engagement
            </h2>
            <p data-in className="mt-4 text-[clamp(13px,1.1vw,17px)] leading-relaxed text-paper/70">
              {title}. A forward deployed role, a client engagement, or a system that has to stop falling over: send the problem, and I reply within a few days.
            </p>

            <p data-in className="mt-[3vw] text-[clamp(11px,0.9vw,13px)] text-sand">Send the problem</p>
            <div data-in className="mt-2 flex items-center justify-between gap-4 border-b border-paper/20 pb-3">
              <a href={`mailto:${email}`} className="truncate font-display text-[clamp(1.1rem,1.9vw,2rem)] tracking-[-0.03em] transition-colors hover:text-sand">
                {email}
              </a>
              <button type="button" onClick={copy} aria-label="Copy email address" className="shrink-0 text-paper/60 transition-colors hover:text-sand">
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              </button>
            </div>
            <a
              data-in
              href={BOOKING_URL}
              target="_blank"
              rel="noreferrer"
              className="roll mt-6 inline-flex border border-paper/30 px-3.5 py-2 text-[12px] transition-colors hover:border-sand hover:bg-sand hover:text-ink"
            >
              <RollText text="Book a scoping call" />
            </a>

            <div data-in className="mt-[3vw] grid grid-cols-2 gap-8 text-[clamp(12px,0.95vw,14px)]">
              <div>
                <p className="text-[clamp(11px,0.9vw,13px)] text-sand">Explore</p>
                <ul className="mt-3 space-y-1.5">
                  {STOPS.map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        onClick={(e) => {
                          e.preventDefault()
                          scrollToId(s.id)
                        }}
                        className="roll text-paper/85 hover:text-sand"
                      >
                        <RollText text={s.label} />
                      </a>
                    </li>
                  ))}
                  {[
                    { label: "Blog", href: "/blog" },
                    { label: "Now", href: "/now" },
                    { label: "Uses", href: "/uses" },
                  ].map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="roll text-paper/85 hover:text-sand">
                        <RollText text={l.label} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[clamp(11px,0.9vw,13px)] text-sand">Follow</p>
                <ul className="mt-3 space-y-1.5">
                  {[...follow.map((l) => ({ label: l.label, href: l.url })), { label: "RSS", href: "/rss.xml" }].map((l) => (
                    <li key={l.label}>
                      <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="roll text-paper/85 hover:text-sand">
                        <RollText text={l.label} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-paper/10 pt-5 text-[11px] text-paper/45">
          <span>© {new Date().getFullYear()} {name}</span>
          <span className="max-sm:hidden">{location}</span>
          <a href="/uses#credits" className="hover:text-sand">Photo credits</a>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              scrollToId("top")
            }}
            className="hover:text-sand"
          >
            Back to top
          </a>
        </div>
      </footer>
    </>
  )
}
