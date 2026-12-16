import { GithubSkyline } from "@/components/github-skyline"
import { EspressoAbout } from "@/components/espresso/about"
import { Achievements, type Achievement } from "@/components/espresso/achievements"
import { ChapterRail, chapter } from "@/components/espresso/chapter"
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
import { OrbitHero } from "@/components/ui/orbit-cards-hero"
import { ParallaxComponent } from "@/components/ui/parallax-scrolling"
import { BOOKING_URL, resume } from "@/data/resume"

// Every figure below is already on the site and was measured in production.
const ACHIEVEMENTS: Achievement[] = [
  {
    value: "535/536",
    fill: "documents",
    title: "fields read right",
    text: "Veridoc's vision model against three shipping documents, with ten cross-checks behind it, on one 2 GB server.",
    link: { label: "Read the write-up", href: "/blog/shipping-an-ai-document-checker-on-one-small-server" },
  },
  {
    value: "90%",
    fill: "agents",
    title: "off the Cloud Run bill",
    text: "From $562 to about $56 a month at Proploy, with every agent stream still live.",
    link: { label: "Read the case study", href: "/work/proploy" },
  },
  {
    value: "85%",
    fill: "storefront",
    title: "faster image loads",
    text: "From over three seconds to under 200ms at Dunne, through the Next.js, Nginx and CloudFront pipeline I built as the only engineer.",
  },
  {
    value: "99.99%",
    fill: "voice",
    title: "uptime",
    text: "The same Dunne platform, held across two months of live traffic from 1,000+ shoppers.",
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
    text: "Document AI for customs: a vision model reads three shipping documents, ten cross-checks compare them, and a person clears every conflict.",
  },
  {
    year: "2026",
    when: "Now",
    title: "Orqen · in progress",
    text: "An online judge for AI agents, on Redis Streams and Postgres. It runs end to end today; the Claude provider is the next milestone.",
  },
]

export default function HomePage() {
  useSmoothScroll()
  const short = resume.name.split(" ").slice(0, 2).join(" ")

  return (
    <main className="w-full overflow-x-clip bg-deep">
      <Loader />
      <div aria-hidden className="ep-grain pointer-events-none fixed inset-0 z-[150]" />
      <EspressoNav name={short} />
      <ChapterRail />

      {/* Opening: the orbit-of-cards hero. The thesis hero follows it. */}
      <OrbitHero className="relative z-10" brand={short} appHref={BOOKING_URL} />

      {/* Hook: the thesis in one breath. */}
      <EspressoHero
        name={short}
        headline={["The demo is the easy part.", "I ship what comes after."]}
        intro="Forward deployed engineer. I embed with the team that owns the problem, write their workflow down as a spec, and carry the AI into production on AWS and GCP."
      />

      {/* Ch. 01, the gap: the old way, and the belief this whole page rejects. */}
      <div {...chapter("gap")}>
        <ParallaxComponent
          className="z-[6]"
          kicker="Ch. 01 — The gap"
          title={
            <>
              Most AI stalls between the demo
              <br />
              <span className="text-sand">and the people who have to use it.</span>
            </>
          }
          body="A prompt can win a meeting. Production has to survive real documents, real users and Monday's queue. That gap is where I work."
          titleAfter={3}
          layers={[
            { src: "/parallax/sky.webp", depth: 70 },
            { src: "/parallax/mountain.webp", depth: 55 },
            { src: "/parallax/ridge.webp", depth: 10, alt: "A lone figure on a ridge below a snow mountain at dusk" },
          ]}
        />
      </div>

      {/* Ch. 02, field record: what crossing the gap looks like, on screen. */}
      <div {...chapter("record")} className="relative z-10 bg-deep">
        <ProjectsDrive />
        <ProjectIndex />
      </div>

      {/* Ch. 03, the engineer: who carries it across. */}
      <div {...chapter("engineer")}>
        <EspressoAbout
          title={["Embedded,", "not outsourced."]}
          paragraphs={[
            "I work inside the team that owns the problem, not beside it. Since 2025 I've sat with product teams and their users, scoped what actually needed building, and shipped it to production on AWS and GCP.",
            "At Proploy I'm one of three engineers, building the agents on the Anthropic SDK; Cloud Run spend there fell 90%. At Dunne I was the only engineer, and the platform held 99.99% uptime. When scope or priorities move mid-engagement, the delivery date doesn't.",
          ]}
          facts={resume.about.facts}
        />
      </div>

      {/* Ch. 04, the rule. */}
      <div {...chapter("rule")}>
        <EspressoQuote text="Good AI is rarely prompted into existence. It is engineered, in the gap between what the demo shows and what production needs." />
      </div>

      {/* Ch. 05, the method: the four moves every engagement runs. */}
      <div {...chapter("method")}>
        <BeforeShip />
      </div>

      {/* Ch. 06, field kit. */}
      <div {...chapter("kit")}>
        <Toolkit />
      </div>

      {/* Ch. 07, field log. */}
      <div {...chapter("log")}>
        <Journey milestones={MILESTONES} span="2025 to now" />
      </div>

      {/* Ch. 08, proof: the numbers, and the commit record behind them. */}
      <div {...chapter("proof")}>
        <Achievements items={ACHIEVEMENTS} />
        <div className="relative z-10 bg-deep">
          <GithubSkyline />
        </div>
      </div>

      {/* Ch. 09, field notes. */}
      <div {...chapter("notes")}>
        <Writing />
      </div>

      {/* Ch. 10, the engagement: the one action the story earns. */}
      <div {...chapter("engage")}>
        <EspressoFooter
          name={resume.name}
          email={resume.email}
          location={resume.location}
          title="Bring me the workflow your team has given up on"
          links={resume.links}
        />
      </div>
    </main>
  )
}
