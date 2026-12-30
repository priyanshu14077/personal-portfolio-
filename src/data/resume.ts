import type { TornPostcardPortfolioProps } from "@/components/ui/torn-postcard-portfolio"

export const GITHUB_USER = "priyanshu14077"
export const BOOKING_URL = "https://cal.com/priyanshu-kumar-qvlmdx"

export const resume = {
  name: "Priyanshu Kumar Singh",
  role: "Forward deployed engineer · AI agents in production",
  location: "New Delhi, India",
  since: "2025",
  headline: ["I learn your business,", "then ship its AI."],
  intro: "Forward deployed engineer. I embed with the team that has the problem, turn their workflow into a spec, and take the AI solution all the way to production.",
  note: "3 field deployments, measured in production",
  about: {
    title: "About me",
    subtitle: "A forward deployed engineer who owns the outcome, not just the ticket",
    text: "I turn messy client problems into working software. At Fruition Services I build voice agents and document tools that cite their sources and wait for a person to approve. At Proploy I led a three-engineer team and built the search and live streaming behind a 13-tool AI agent. 1.5 years in Python and TypeScript.",
    facts: [
      { label: "Based in", value: "New Delhi, India" },
      { label: "Now", value: "AI Engineer, Fruition Services" },
      { label: "Education", value: "B.Tech, Automation & Robotics · GGSIPU, 2026 · GPA 8.0/10" },
    ],
    skills: ["Python", "TypeScript", "SQL", "Rust", "LLM agents", "RAG", "Evals", "Voice agents", "FastAPI", "Next.js", "PostgreSQL", "AWS", "GCP Cloud Run", "Docker", "GitHub Actions"],
  },
  projects: [
    {
      name: "Proploy",
      year: "2025",
      role: "Forward deployed · one of three engineers",
      description:
        "Built an AI-powered procurement platform on the native Anthropic SDK as one of three engineers on a team of five. Engineered a Claude RAG agent, real-time SSE streaming with Redis caching, and Supabase PostgreSQL search tuned to under 50ms; cut Cloud Run spend 90%, from $562 to about $56 a month.",
      tags: ["Anthropic SDK", "FastAPI", "Next.js", "Cloud Run"],
      url: "https://proploy.io",
      note: "catalog ingestion: 3 days → 20 seconds",
      scene: "peak",
    },
    {
      name: "Dunne",
      year: "2025",
      role: "Forward deployed · sole engineer",
      description:
        "As the only engineer, delivered a jewelry customization platform that tracked 1,000+ shoppers at 99.99% uptime. Architected a Next.js, Nginx and AWS CloudFront delivery pipeline that cut image TTFB by 85%, from 3s+ to under 200ms.",
      tags: ["Next.js", "Nginx", "CloudFront"],
      url: "https://dunne.co.in",
      note: "image TTFB down 85%",
      scene: "sun",
    },
    {
      name: "Emtech Solutions",
      year: "2025",
      role: "Client delivery · sole engineer",
      description:
        "Owned the corporate website for an MEPF engineering firm end to end, from UI/UX design to production. A responsive Next.js site presenting 72+ projects across 12 sectors, with certifications, careers and a proposal-request form that captures inbound leads.",
      tags: ["Next.js", "UI/UX"],
      url: "https://emtec-landing-page.vercel.app",
      note: "72+ projects, 12 sectors",
      scene: "dawn",
    },
    {
      name: "Veridoc",
      year: "2026",
      role: "Live build · AI document checks",
      description:
        "Reads a shipment's invoice, packing list and bill of lading with a vision model, then runs ten cross-checks between them. Every doubtful or conflicting value goes to a person, and export stays locked until each one is cleared. Runs on one 2 GB server, deployed by CI after HTTPS smoke tests.",
      tags: ["FastAPI", "Next.js", "PostgreSQL", "Gemini"],
      url: "https://16-179-13-144.sslip.io",
      note: "536 fields, 535 read right",
      scene: "lake",
    },
    {
      name: "Orqen",
      year: "2026",
      role: "In progress · distributed systems",
      description:
        "An online judge for AI agents. A gateway, orchestrator, executor, grader and metering LLM proxy pass work over Redis Streams, Postgres decides when every test is in, and results stream back over SSE. An integration test kills the executor mid-run and the submission still scores.",
      tags: ["FastAPI", "Redis Streams", "PostgreSQL", "Next.js"],
      url: `https://github.com/${GITHUB_USER}/orqen`,
      note: "Codeforces, but for agents",
      scene: "forest",
    },
    {
      name: "Flowforge",
      year: "2025",
      role: "Prototype · AI workflows",
      description:
        "A visual, drag-and-drop AI workflow builder. Its async execution engine runs LLM, HTTP and Condition nodes in topological order, supports webhook-triggered runs, and uses Groq LPU inference for low-latency LLM steps.",
      tags: ["Node.js", "TypeScript", "Prisma", "Groq"],
      url: `https://github.com/${GITHUB_USER}/Flowforge`,
      note: "workflows as executable graphs",
      scene: "river",
    },
    {
      name: "Taxops",
      year: "2026",
      role: "Prototype · fintech copilot",
      description:
        "An AI-native tax and expense copilot for Indian solopreneurs. An async FastAPI backend with SQLAlchemy 2.0, Alembic, Redis and JWT authentication, with background CSV bank-statement imports stored in integer paise for exact financial precision.",
      tags: ["FastAPI", "SQLAlchemy", "Redis"],
      note: "precise to the paisa",
      scene: "lake",
    },
    {
      name: "CEX",
      year: "2026",
      role: "Prototype · trading systems",
      description:
        "A simulated stock exchange with virtual INR wallets and JWT-secured APIs. Supports market and limit orders, FIFO cost basis and portfolio P/L, with Alpha Vantage market data behind a 5-minute cache and a mock-data fallback.",
      tags: ["Next.js 16", "FastAPI", "Supabase"],
      url: `https://github.com/${GITHUB_USER}/CEX`,
      note: "market & limit orders, FIFO P/L",
      scene: "night",
    },
  ],
  route: [
    {
      org: "Emtech Solutions",
      year: "Apr – Jun 2025",
      title: "Software engineering intern",
      place: "MEPF engineering",
      text: "Turned an engineering firm's requirements into a scoped build, then designed, built and deployed its website.",
    },
    {
      org: "Dunne",
      year: "Jun – Oct 2025",
      title: "Software engineer",
      place: "Jewellery customisation",
      text: "The only engineer in a six-person team. Ran the store on AWS at 99.9% uptime and kept product and order data in sync with Shopify.",
    },
    {
      org: "Proploy",
      year: "Oct 2025 – Sep 2026",
      title: "Full-stack engineer & team lead",
      place: "AI software marketplace",
      text: "Led three engineers and merged about 140 pull requests. Built the search and live streaming behind a 13-tool AI agent that compares software in about 11 seconds.",
    },
    {
      org: "Fruition Services",
      year: "Sep 2026 – now",
      title: "AI engineer",
      place: "AI delivery for clients",
      text: "Built a voice agent that makes phone calls and replies in about 1.1 seconds. Prototyped a quoting tool that reads building PDFs for an estimator to approve.",
    },
  ],
  email: "kumarpriyanshu20012@gmail.com",
  links: [
    { label: "Book a call", url: BOOKING_URL },
    { label: "GitHub", url: `https://github.com/${GITHUB_USER}` },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/priyanshu-kumar-singh14/" },
  ],
  labels: ["Home", "About", "Work", "Experience", "Contact"],
  workTitle: "Deployments & prototypes",
  routeTitle: "Experience",
  contactTitle: "Bring me your hardest workflow",
} satisfies TornPostcardPortfolioProps

/** The projects printed on the clay résumé, from the December 2026 PDFs. */
export const resumeProjects = [
  ["Veridoc", "Checks customs documents; 535 of 536 fields read correctly"],
  ["Orqen", "Online judge for AI agents, with live results over SSE"],
  ["Recongrid", "Matches bank payments to invoices, in Rust"],
  ["dfab", "Routes each request to the cheapest suitable AI model"],
]

export const certificates = [
  { name: "Databricks Accredited AI Agent Fundamentals", from: "Databricks Academy", date: "October 2026", image: "/certs/databricks-ai-agents.jpg" },
  { name: "Databricks Fundamentals Accreditation", from: "Databricks Academy", date: "October 2026", image: "/certs/databricks-fundamentals.jpg" },
  { name: "Claude Platform 101", from: "Claude Academy", date: "October 2026", image: "/certs/claude-platform-101.jpg", verify: "https://academy.claude.com/verify/9bc71cfba234882ae5c9577c62066d37" },
  { name: "Introduction to Model Context Protocol", from: "Claude Academy", date: "October 2026", image: "/certs/model-context-protocol.jpg", verify: "https://academy.claude.com/verify/5fb35956d217ec7c8f3faf50788b7ad5" },
  { name: "Claude Code 101", from: "Claude Academy", date: "October 2026", image: "/certs/claude-code-101.jpg", verify: "https://academy.claude.com/verify/5798e5ac9c2fc12330d58ee7b4cc02fd" },
]
