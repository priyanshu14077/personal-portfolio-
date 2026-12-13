import { GithubSkyline } from "@/components/github-skyline"
import { EspressoAbout } from "@/components/espresso/about"
import { Achievements, type Achievement } from "@/components/espresso/achievements"
import { BeforeShip } from "@/components/espresso/before-ship"
import { ProjectIndex } from "@/components/espresso/build-slider"
import { ProjectsDrive } from "@/components/espresso/projects-drive"
import { EspressoFooter } from "@/components/espresso/footer"
import { EspressoHero } from "@/components/espresso/hero"
import { Journey, type Milestone } from "@/components/espresso/journey"
import { Loader } from "@/components/espresso/loader"
import { useSmoothScroll } from "@/components/espresso/motion"
import { EspressoNav } from "@/components/espresso/nav"
import { EspressoQuote } from "@/components/espresso/quote"
import { Toolkit } from "@/components/espresso/toolkit"
import { Writing } from "@/components/espresso/writing"
import { ParallaxComponent } from "@/components/ui/parallax-scrolling"
import { resume } from "@/data/resume"

// Every figure below is already on the site and was measured in production.
const ACHIEVEMENTS: Achievement[] = [
  {
    value: "20s",
    fill: "agents",
    title: "per catalog product",
    text: "Proploy's catalog ingestion used to take three days. The agent pipeline now scrapes, structures and embeds a product in about twenty seconds.",
    link: { label: "Read the case study", href: "/work/proploy" },
  },
  {
    value: "90%",
    fill: "documents",
    title: "off the Cloud Run bill",
    text: "From $562 to about $56 a month at Proploy, without slowing a single stream down.",
  },
  {
    value: "85%",
    fill: "storefront",
    title: "faster image loads",
    text: "From three seconds and more to under 200ms at Dunne, through a Next.js, Nginx and CloudFront pipeline I built as the only engineer.",
  },
  {
    value: "99.99%",
    fill: "voice",
    title: "uptime",
    text: "The same Dunne platform over two months of 1,000+ shoppers customising jewellery.",
  },
]

const MONTHS: Record<string, string> = { Jan: "January", Feb: "February", Mar: "March", Apr: "April", May: "May", Jun: "June", Jul: "July", Aug: "August", Sep: "September", Oct: "October", Nov: "November", Dec: "December" }

const MILESTONES: Milestone[] = [
  ...resume.route.map((r) => {
    // "Apr – Jun 2025" or "Oct 2025 – now": the month starts the range, the first four-digit number is the year.
    const mon = r.year.split(" ")[0]
    const year = r.year.match(/\d{4}/)?.[0] ?? ""
    return { year, when: MONTHS[mon] ?? mon, title: `${r.org} · ${r.title}`, text: r.text }
  }),
  {
    year: "2026",
    when: "Live",
    title: "Veridoc · independent build",
    text: "A vision model reads three shipping documents and ten cross-checks compare them; 535 of 536 fields read right, on one 2 GB server.",
  },
  {
    year: "2026",
    when: "Now",
    title: "Orqen · in progress",
    text: "An online judge for AI agents over Redis Streams and Postgres. It already runs end to end on a fake model; the real Claude backend comes next.",
  },
]

export default function HomePage() {
  useSmoothScroll()
  const [aboutText, ...rest] = resume.about.text.split(". ")

  return (
    <main className="w-full overflow-x-clip bg-deep">
      <Loader />
      <div aria-hidden className="ep-grain pointer-events-none fixed inset-0 z-[150]" />
      <EspressoNav name={resume.name.split(" ").slice(0, 2).join(" ")} />
      <EspressoHero
        name={resume.name.split(" ").slice(0, 2).join(" ")}
        headline={resume.headline as [string, string]}
        intro={resume.intro}
      />
      <ParallaxComponent
        className="z-[6]"
        kicker="Forward deployed"
        title={
          <>
            I go where the problem lives,
            <br />
            <span className="text-sand">and stay until it ships.</span>
          </>
        }
        body="Embedded with the team that has the problem: their workflow becomes a spec, and the spec becomes AI running in production."
        titleAfter={3}
        layers={[
          { src: "/parallax/sky.webp", depth: 70 },
          { src: "/parallax/mountain.webp", depth: 55 },
          { src: "/parallax/ridge.webp", depth: 10, alt: "A lone figure on a ridge below a snow mountain at dusk" },
        ]}
      />
      <div className="relative z-10 bg-deep">
        <ProjectsDrive />
        <ProjectIndex />
      </div>
      <EspressoAbout
        title={["An Engineer of", "Shipped Things."]}
        paragraphs={[`${aboutText}.`, rest.join(". ")]}
        facts={resume.about.facts}
      />
      <EspressoQuote text="Good AI is rarely prompted into existence. It is engineered, in the gap between what the demo shows and what production needs." />
      <Toolkit />
      <Journey milestones={MILESTONES} span="2025 to now" />
      <BeforeShip />
      <Achievements items={ACHIEVEMENTS} />
      <div className="relative z-10 bg-deep">
        <GithubSkyline />
      </div>
      <Writing />
      <EspressoFooter
        name={resume.name}
        email={resume.email}
        location={resume.location}
        title={resume.contactTitle}
        links={resume.links}
      />
    </main>
  )
}
