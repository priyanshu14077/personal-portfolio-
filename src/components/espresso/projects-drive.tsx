import { Bot, FileCheck2, Handshake, Layers, Trophy, Wrench } from "lucide-react"

import { ArrivalPalaceScroll, type ArrivalContent } from "@/components/ui/arrival-palace-scroll"
import { projects } from "@/data/projects"

const find = (title: string) => {
  const p = projects.find((x) => x.title === title)
  if (!p) throw new Error(`No project called ${title} in data/projects.ts`)
  return p
}
const hrefOf = (title: string) => {
  const p = find(title)
  return p.caseStudy?.href ?? p.link?.href
}

const clients = projects.filter((p) => !p.meta?.startsWith("Independent")).length
const independent = projects.length - clients

/* The film is public/film/projects-*.mp4, cut from the screenshots in this order (seconds):
   Proploy home 0–2.0, SAM chat 1.6–3.6, Veridoc cross-checks 3.2–5.2, Tether 4.8–6.2,
   Orqen problems 5.8–7.0, Orqen judge 6.6–8.375. The travel curve holds the camera on the
   frame each line talks about. */
const CONTENT: ArrivalContent = {
  film: {
    large: "/film/projects-1920.mp4",
    small: "/film/projects-1280.mp4",
    poster: "/film/projects-poster.jpg",
    label: "Screens from Proploy, Veridoc, Tether and Orqen, one after another",
    seconds: 8.375,
  },
  travel: [
    [0, 0],
    [0.2, 1.2],
    [0.32, 2.3],
    [0.44, 2.85],
    [0.54, 3.75],
    [0.74, 4.7],
    [0.84, 6.95],
    [0.95, 8.3],
  ],
  nav: { brand: "Field record", number: "/ Ch. 02", place: "2025 to now", action: { label: "Every build ↓", href: "#every-build" } },
  opening: { kicker: "Ch. 02 — Field record", title: "Systems in service." },
  note: { number: "Proploy · agents", text: "A buyer describes the problem. SAM interviews them, shortlists products, and writes the brief." },
  statement: ["Checked against", "the documents,", "not the demo."],
  brand: { number: "Veridoc", text: "document AI" },
  close: {
    kicker: `${projects.length} builds since 2025`,
    title: "Shipped, then measured.",
    ring: "THE FULL RECORD · THE FULL RECORD ·",
    ctaLabel: "See the full record",
    ctaHref: "#every-build",
  },
  house: {
    kicker: "The record",
    title: { before: "Built for the people who use it, not for the ", accent: "demo." },
    text: `${projects.length} systems since 2025: ${clients} inside client teams, ${independent} built end to end on my own. Agents, document AI, voice, and the infrastructure that keeps them standing.`,
    facts: [
      { title: "Systems", value: String(projects.length), Icon: Layers },
      { title: "Client teams", value: String(clients), Icon: Handshake },
      { title: "Independent", value: String(independent), Icon: Wrench },
    ],
  },
  stay: {
    kicker: "Three cases",
    title: { before: "Three problems, three kinds of ", accent: "AI." },
    cta: { label: "The full record", href: "#every-build" },
  },
  rooms: [
    {
      image: "/projects/proploy/sam-chat.jpg",
      alt: "Proploy's SAM asking a buyer about their team, then returning a shortlist",
      Icon: Bot,
      art: "Agents in production",
      title: "Proploy",
      text: "An AI software marketplace. I build its agents on the Anthropic SDK: they interview a buyer, shortlist products and write the brief, streamed live.",
      href: hrefOf("Proploy"),
    },
    {
      image: "/projects/veridoc/cross-checks.jpg",
      alt: "Veridoc flagging a package count that differs between the packing list and the bill of lading",
      Icon: FileCheck2,
      art: "Document AI",
      title: "Veridoc",
      text: "Customs paperwork, checked by machine and cleared by a person. Three documents read, ten cross-checks run, nothing exported while a conflict is open.",
      href: hrefOf("Veridoc"),
    },
    {
      image: "/projects/orqen/judge-completed.jpg",
      alt: "Orqen judging a submission: 8 of 8 tests passed, 100 out of 100",
      Icon: Trophy,
      art: "Agent evaluation",
      title: "Orqen",
      text: "An online judge for AI agents. Redis Streams fan each submission out to its tests, Postgres decides when the last result is in, and the score streams back live.",
      href: hrefOf("Orqen"),
    },
  ],
}

export function ProjectsDrive() {
  return <ArrivalPalaceScroll content={CONTENT} id="work" />
}
