import type { LuminaSlide } from "@/components/ui/lumina-interactive-list"

// Live projects use screenshots of the real sites (Proploy, Veridoc, Tether, Emtech, Orqen and EZ Works
// were re-captured raw in December 2026; the rest are still framed on the old navy). Prototypes without a
// public deploy use an illustration of what they do, captioned as such.
export const projects: LuminaSlide[] = [
  {
    title: "Proploy",
    meta: "Full-stack engineer & team lead, 2025 to 2026",
    description:
      "An AI-powered B2B software marketplace. I led a three-engineer team and built the search and live streaming behind a 13-tool agent that compares software by team size, budget and region in about 11 seconds.",
    media: "/projects/proploy/home.jpg",
    screen: "/story/proploy.jpg",
    video: "/videos/proploy-launch.mp4",
    tags: ["Anthropic SDK", "FastAPI", "Next.js", "Cloud Run"],
    link: { label: "Visit proploy.io", href: "https://proploy.io" },
    caseStudy: { label: "Read the case study", href: "/work/proploy" },
  },
  {
    title: "Dunne",
    meta: "Software engineer, 2025",
    description:
      "A jewellery customisation store. I was the only engineer in a six-person team: I ran the platform on AWS at 99.9% uptime and kept products and orders in sync with Shopify.",
    media: "/projects/dunne.jpg",
    screen: "/story/dunne.jpg",
    tags: ["Next.js", "Nginx", "AWS CloudFront"],
    link: { label: "Visit dunne.co.in", href: "https://dunne.co.in" },
  },
  {
    title: "Emtech Solutions",
    meta: "Software engineering intern, 2025",
    description:
      "The corporate site for an MEPF engineering firm, which I owned from design to deployment: 72+ projects across 12 sectors and a proposal form that brings in leads.",
    media: "/projects/emtech.jpg",
    screen: "/story/emtech.jpg",
    tags: ["Next.js", "UI/UX design"],
    link: { label: "Visit the site", href: "https://emtec-landing-page.vercel.app" },
  },
  {
    title: "Veridoc",
    meta: "Independent build, live",
    description:
      "Reads a shipment's invoice, packing list and bill of lading with a vision model, checks them against each other with ten rules, and exports nothing until a person clears every doubtful or conflicting value.",
    media: "/projects/veridoc.jpg",
    screen: "/story/veridoc.jpg",
    tags: ["FastAPI", "Next.js", "PostgreSQL", "Gemini"],
    link: { label: "Visit the live demo", href: "https://16-179-13-144.sslip.io" },
    caseStudy: { label: "Read the write-up", href: "/blog/shipping-an-ai-document-checker-on-one-small-server" },
  },
  {
    title: "Tether",
    meta: "Independent build, live",
    description:
      "Finds the agencies that implement a SaaS product in its official partner directory, verifies which founders can be emailed, and runs a short, capped sequence to them.",
    media: "/projects/tether.jpg",
    screen: "/story/tether.jpg",
    tags: ["Python", "Resend", "React Flow"],
    link: { label: "Visit the live site", href: "https://site-two-pi-85.vercel.app/" },
  },
  {
    title: "Orqen",
    meta: "Independent build, in progress",
    description:
      "An online judge for AI agents, like Codeforces but for prompts and agent code. Redis Streams fan each submission out to its tests, Postgres decides when the last result is in, and the score streams back to the browser live.",
    media: "/projects/orqen.jpg",
    screen: "/story/orqen.jpg",
    tags: ["FastAPI", "Redis Streams", "PostgreSQL", "Next.js"],
    link: { label: "View on GitHub", href: "https://github.com/priyanshu14077/orqen" },
  },
  {
    title: "Bidwright",
    meta: "Independent build",
    description:
      "Turns a stack of RFP documents into a cited, checked brief. It reads every document in the pack, cites each extracted value to a line on a page, and flags where the documents disagree.",
    media: "/projects/bidwright.jpg",
    screen: "/story/bidwright.jpg",
    tags: ["Python", "FastAPI", "React", "PostgreSQL"],
    link: { label: "View on GitHub", href: "https://github.com/priyanshu14077/Bidwright" },
    caption: "Illustration",
  },
  {
    title: "Riverline voice agent",
    meta: "Independent build",
    description:
      "A real-time voice agent for collection calls, in Hindi and English. Speech streams through STT, an LLM and TTS while a state machine, not the prompt, steers the call.",
    media: "/projects/riverline.jpg",
    screen: "/story/riverline.jpg",
    tags: ["TypeScript", "Node.js", "Python", "XState"],
    link: { label: "View on GitHub", href: "https://github.com/priyanshu14077/voice-agent-orchestrator" },
    caption: "Illustration",
  },
  {
    title: "Flowforge",
    meta: "Independent build",
    description:
      "A drag-and-drop builder for AI workflows. An async engine runs LLM, HTTP and condition nodes in order, triggered by webhooks, with Groq for fast LLM steps.",
    media: "/projects/flowforge.jpg",
    screen: "/story/flowforge.jpg",
    tags: ["Node.js", "TypeScript", "Prisma", "Groq"],
    link: { label: "View on GitHub", href: "https://github.com/priyanshu14077/Flowforge" },
    caption: "Illustration",
  },
  {
    title: "Taxops",
    meta: "Independent build",
    description:
      "A tax and expense copilot for Indian solopreneurs. Bank statements import in the background, and every amount is stored in whole paise so totals never drift.",
    media: "/projects/taxops.jpg",
    screen: "/story/taxops.jpg",
    tags: ["FastAPI", "SQLAlchemy", "Redis"],
    caption: "Illustration",
  },
  {
    title: "CEX",
    meta: "Independent build",
    description:
      "A simulated stock exchange with virtual rupee wallets: market and limit orders, FIFO cost basis and live P/L, on cached market data for ten US stocks.",
    media: "/projects/cex.jpg",
    screen: "/story/cex.jpg",
    tags: ["Next.js 16", "FastAPI", "Supabase"],
    link: { label: "View on GitHub", href: "https://github.com/priyanshu14077/CEX" },
    caption: "Illustration",
  },
  {
    title: "EZ Works",
    meta: "Independent build, live",
    description:
      "A showcase of demanding React interfaces: a recursive tree with lazy loading, deep nesting and drag-to-reorder, and a Kanban board on normalised state where moving a card never re-renders the whole board.",
    media: "/projects/ezworks.jpg",
    screen: "/story/ez-works.jpg",
    tags: ["Next.js 16", "React 19", "dnd-kit", "Tailwind CSS"],
    link: { label: "Visit the site", href: "https://ez-works-five.vercel.app" },
  },
]
