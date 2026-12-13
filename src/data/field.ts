// Content for the sections below the scroll chapters. Every figure here was measured in production.

export type Impact = { value: string; label: string; context: string }

export const impact: Impact[] = [
  { value: "3d → 20s", label: "Catalog ingestion", context: "Per product, Proploy's agent pipeline" },
  { value: "1,000+", label: "Shoppers tracked", context: "Customization platform at Dunne" },
  { value: "99.99%", label: "Uptime", context: "Same platform, over two months" },
  { value: "−85%", label: "Image load time", context: "From 3s+ to under 200ms at Dunne" },
  { value: "−90%", label: "Cloud Run spend", context: "$562 → ~$56 a month at Proploy" },
  { value: "<50ms", label: "Search latency", context: "Tuned Supabase Postgres at Proploy" },
]

export type CaseStudy = {
  name: string
  kind: "client" | "independent"
  /** What kind of system it is. */
  category: string
  /** Dates for client work; independent builds are marked as such. */
  period: string
  role: string
  /** One sentence: the problem the work answers. */
  problem: string
  /** Exactly three points, so every card carries the same weight. */
  built: [string, string, string]
  /** Exactly three facts, numbers where the work has them. */
  facts: [Fact, Fact, Fact]
  stack: string[]
  link?: { label: string; href: string }
  /** Path of the in-site case study, e.g. "/work/proploy". */
  caseStudy?: string
  /** Featured builds span the full row and show real screenshots. */
  featured?: boolean
  screenshots?: { src: string; alt: string }[]
}

export type Fact = { value: string; label: string }

const GH = "https://github.com/priyanshu14077"

export const caseStudies: CaseStudy[] = [
  {
    name: "Proploy",
    kind: "client",
    category: "AI procurement",
    period: "Oct 2025 – present",
    role: "Full-stack engineer, one of three engineers on a team of 5",
    problem: "Getting a product into the catalog took about three days of scraping and structuring by hand.",
    built: [
      "Claude-based RAG agent on the native Anthropic SDK",
      "Real-time SSE streaming chat with Redis caching",
      "Supabase Postgres tuned with RLS and GIN indexes, on auto-scaling Cloud Run",
    ],
    facts: [
      { value: "20s", label: "catalog ingestion per product, from 3 days" },
      { value: "<50ms", label: "search latency" },
      { value: "−90%", label: "Cloud Run spend" },
    ],
    stack: ["Anthropic SDK", "FastAPI", "Next.js", "Cloud Run"],
    link: { label: "Visit proploy.io", href: "https://proploy.io" },
    screenshots: [
      { src: "/projects/proploy/sam-chat.jpg", alt: "Ask SAM: a buyer describes their team and SAM asks follow-ups, then returns a scored shortlist of three products" },
      { src: "/projects/proploy/brief.jpg", alt: "A generated brief: executive summary, objectives, requirements and a shortlist, for a 45-person field service team" },
      { src: "/projects/proploy/decision-inputs.jpg", alt: "Decision inputs: the goal, budget, team size, integrations and compliance SAM captured from the conversation" },
      { src: "/projects/proploy/dashboard.jpg", alt: "The expert workspace: engagements, proposals, contracts, messages and recent activity" },
    ],
    caseStudy: "/work/proploy",
  },
  {
    name: "Dunne",
    kind: "client",
    category: "Jewellery e-commerce",
    period: "Jun 2025 – Jan 2026",
    role: "Full-stack engineer, sole engineer on a team of 6",
    problem: "A customisation store had to hold up under heavy traffic while product images took 3s+ to load.",
    built: [
      "The only engineer, from build to launch",
      "The jewellery customisation platform, end to end",
      "A Next.js, Nginx and AWS CloudFront image pipeline",
    ],
    facts: [
      { value: "1,000+", label: "shoppers tracked" },
      { value: "99.99%", label: "uptime over two months" },
      { value: "<200ms", label: "image load, from 3s+" },
    ],
    stack: ["Next.js", "Nginx", "AWS CloudFront", "S3"],
    link: { label: "Visit dunne.co.in", href: "https://dunne.co.in" },
  },
  {
    name: "Emtech Solutions",
    kind: "client",
    category: "MEPF engineering",
    period: "Apr 2025 – Jun 2025",
    role: "Full-stack engineer, sole owner",
    problem: "An engineering firm needed to show its portfolio and turn visitors into business leads.",
    built: [
      "UI/UX design through to production deployment",
      "A responsive Next.js site with certifications and careers pages",
      "A proposal-request form that captures inbound leads",
    ],
    facts: [
      { value: "72+", label: "projects showcased" },
      { value: "12", label: "sectors covered" },
      { value: "1", label: "engineer, design to deploy" },
    ],
    stack: ["Next.js", "Tailwind CSS", "UI/UX design"],
    link: { label: "Visit the site", href: "https://emtec-landing-page.vercel.app" },
  },
  {
    name: "Veridoc",
    kind: "independent",
    category: "AI document extraction",
    period: "Independent build",
    role: "Solo build, live on AWS",
    problem:
      "A customs broker's team retypes every invoice, packing list and bill of lading by hand, and a typo that slips through means an amended Bill of Entry.",
    built: [
      "Vision-model extraction with a confidence score on every field, and each value highlighted on the page it came from",
      "Ten deterministic cross-checks between the three documents; export stays locked until each conflict is fixed or accepted with a reason",
      "Five containers on one server, deployed by CI only after the real production stack passes HTTPS smoke tests",
    ],
    facts: [
      { value: "99.8%", label: "of 536 fields read correctly on the sample documents" },
      { value: "10", label: "cross-check rules across the three documents" },
      { value: "2 GB", label: "server running the whole app" },
    ],
    stack: ["FastAPI", "Next.js", "PostgreSQL", "Gemini"],
    link: { label: "Visit the live demo", href: "https://16-179-13-144.sslip.io" },
    caseStudy: "/blog/shipping-an-ai-document-checker-on-one-small-server",
    featured: true,
    screenshots: [
      { src: "/projects/veridoc-app.jpg", alt: "A Veridoc shipment with two conflicts: the container numbers and the invoice number differ between documents, and export is locked until they are cleared" },
      { src: "/projects/veridoc-review.jpg", alt: "Veridoc's review screen: the packing list PDF with the container number highlighted beside the flagged field and its conflict" },
    ],
  },
  {
    name: "Tether",
    kind: "independent",
    category: "Partner outreach automation",
    period: "Independent build",
    role: "Solo build, live on Vercel",
    problem:
      "Every SaaS product has a ring of small implementation agencies, but finding a founder at each one you can actually email is slow, manual work.",
    built: [
      "Reads official SaaS partner directories into one store, counting a firm listed by five vendors once",
      "Keeps firms under 100 people and ships only addresses the firm printed or that match its own domain format",
      "A capped intro, day-3 and day-10 sequence from your own Resend domain that stops the moment someone replies",
    ],
    facts: [
      { value: "23", label: "partner directories read" },
      { value: "14,008", label: "partner firms found" },
      { value: "4,897", label: "addresses that pass every check" },
    ],
    stack: ["Python", "Resend", "React Flow"],
    link: { label: "Visit the live site", href: "https://site-two-pi-85.vercel.app/" },
    featured: true,
    screenshots: [
      { src: "/projects/tether-app.jpg", alt: "Tether's pipeline view: a HubSpot partner directory linked to five agencies and their founders" },
      { src: "/projects/tether-how.jpg", alt: "Tether's how-it-works steps beside a terminal dry run of the send command" },
    ],
  },
  {
    name: "Orqen",
    kind: "independent",
    category: "Distributed systems",
    period: "Independent build, in progress",
    role: "Solo build",
    problem:
      "Judging an AI agent means running many tests at once, metering every model call, and still scoring fairly when a worker dies.",
    built: [
      "Five services on Redis Streams, with stuck work reclaimed and bad messages dead-lettered",
      "Postgres, not Redis, decides when the last test result is in",
      "A metering LLM proxy that speaks the Anthropic Messages API",
    ],
    facts: [
      { value: "5", label: "services in the judging pipeline" },
      { value: "kill -9", label: "mid-run, no test lost" },
      { value: "RLS", label: "on every table, hidden tests stay hidden" },
    ],
    stack: ["FastAPI", "Redis Streams", "PostgreSQL", "Next.js"],
    link: { label: "View on GitHub", href: `${GH}/orqen` },
    screenshots: [
      { src: "/projects/orqen/judge-completed.jpg", alt: "An Orqen judge run: eight tests pass through queued, expanding, running and aggregating to a final 100 out of 100" },
      { src: "/projects/orqen/problems.jpg", alt: "Orqen's practice archive: ten problems by category and difficulty, each with its token budget and time limit" },
      { src: "/projects/orqen/submit.jpg", alt: "An Orqen problem page: the task, scoring rules and a sample beside the system-prompt editor and model picker" },
      { src: "/projects/orqen/judge-running.jpg", alt: "An Orqen submission mid-run, five of eight tests passed, each with its tokens, steps and latency" },
    ],
  },
  {
    name: "Bidwright",
    kind: "independent",
    category: "AI document extraction",
    period: "Independent build",
    role: "Solo build, design to deploy",
    problem: "Pricing a bid means reading every document in an RFP pack by hand and catching where they disagree.",
    built: [
      "Extraction that cites every value to a line on a page",
      "Flags where documents in the same pack disagree",
      "Per-workspace isolation with Postgres row-level security and four roles",
    ],
    facts: [
      { value: "Cited", label: "every extracted value" },
      { value: "RLS", label: "isolation per workspace" },
      { value: "4", label: "invite-only roles" },
    ],
    stack: ["Python", "FastAPI", "React", "PostgreSQL"],
    link: { label: "View on GitHub", href: `${GH}/Bidwright` },
  },
  {
    name: "Riverline voice agent",
    kind: "independent",
    category: "Real-time voice AI",
    period: "Independent build",
    role: "Solo build",
    problem: "Collection calls need an agent that can listen, talk and be interrupted, in Hindi or English.",
    built: [
      "A streaming speech-to-text, LLM and text-to-speech pipeline over WebSockets",
      "An XState machine runs the conversation, not the prompt",
      "A pub/sub event bus with no direct coupling between services",
    ],
    facts: [
      { value: "~1.5s", label: "measured response, 1.2s target" },
      { value: "2", label: "languages: Hindi, English" },
      { value: "Live", label: "barge-in mid-sentence" },
    ],
    stack: ["TypeScript", "Node.js", "Python", "XState"],
    link: { label: "View on GitHub", href: `${GH}/voice-agent-orchestrator` },
  },
  {
    name: "Flowforge",
    kind: "independent",
    category: "AI workflow automation",
    period: "Independent build",
    role: "Solo build",
    problem: "Teams want to chain LLM calls and APIs into automations without writing glue code each time.",
    built: [
      "A drag-and-drop canvas for building workflows",
      "An async engine that runs nodes in topological order",
      "Webhook-triggered runs with Groq for fast LLM steps",
    ],
    facts: [
      { value: "3", label: "node types: LLM, HTTP, condition" },
      { value: "Async", label: "webhook-triggered runs" },
      { value: "Groq", label: "fast LLM steps" },
    ],
    stack: ["Node.js", "TypeScript", "Prisma", "Neon Postgres"],
    link: { label: "View on GitHub", href: `${GH}/Flowforge` },
  },
  {
    name: "Solana prediction market",
    kind: "independent",
    category: "On-chain systems",
    period: "Independent build",
    role: "Solo build",
    problem: "A parimutuel prediction market, written so the whole program can be read end to end.",
    built: [
      "An Anchor program with one file per instruction",
      "Payout maths kept separate and unit-tested",
      "TypeScript integration tests against a local validator",
    ],
    facts: [
      { value: "Rust", label: "Anchor program" },
      { value: "Binary", label: "parimutuel markets" },
      { value: "Tested", label: "maths and integration" },
    ],
    stack: ["Rust", "Anchor", "Solana", "TypeScript"],
    link: { label: "View on GitHub", href: `${GH}/anchor` },
  },
  {
    name: "Taxops",
    kind: "independent",
    category: "Fintech copilot",
    period: "Independent build",
    role: "Solo build",
    problem: "Indian solopreneurs track tax and expenses across bank statements by hand.",
    built: [
      "An async FastAPI backend with SQLAlchemy 2.0 and Alembic",
      "Bank-statement CSV imports processed in the background",
      "JWT authentication and Redis caching",
    ],
    facts: [
      { value: "Paise", label: "integer money maths" },
      { value: "Async", label: "background imports" },
      { value: "JWT", label: "authenticated API" },
    ],
    stack: ["Python", "FastAPI", "SQLAlchemy", "Redis"],
  },
  {
    name: "CEX",
    kind: "independent",
    category: "Trading systems",
    period: "Independent build",
    role: "Solo build",
    problem: "A safe place to practise trading: a simulated exchange with virtual rupee wallets.",
    built: [
      "Market and limit orders with wallet transaction tracking",
      "FIFO cost basis and portfolio P/L",
      "Alpha Vantage data behind a 5-minute cache with a mock fallback",
    ],
    facts: [
      { value: "2", label: "order types" },
      { value: "FIFO", label: "cost basis and P/L" },
      { value: "10", label: "US stocks supported" },
    ],
    stack: ["Next.js 16", "FastAPI", "Supabase"],
    link: { label: "View on GitHub", href: `${GH}/CEX` },
  },
]

export type ToolGroup = { name: string; tools: string[] }

export const toolbelt: ToolGroup[] = [
  {
    name: "AI / LLM",
    tools: ["Anthropic SDK (Claude)", "Agentic workflows", "RAG pipelines", "LangChain", "LangGraph", "Amazon Bedrock", "Qdrant", "Groq"],
  },
  {
    name: "Backend & distributed",
    tools: ["FastAPI", "Node.js", "NestJS", "Event-driven (Pub/Sub)", "SSE streaming", "Redis caching", "JWT auth"],
  },
  {
    name: "Cloud & DevOps",
    tools: ["GCP Cloud Run", "GCP Pub/Sub", "AWS EC2, S3 and Lambda", "CloudFront", "Docker", "Kubernetes", "Nginx", "CI/CD"],
  },
  {
    name: "Data",
    tools: ["PostgreSQL", "Supabase", "Redis", "MongoDB", "Prisma", "SQLAlchemy"],
  },
  {
    name: "Frontend",
    tools: ["React", "Next.js", "React Native", "Tailwind CSS"],
  },
  {
    name: "Languages",
    tools: ["Python", "TypeScript", "JavaScript", "Go", "SQL"],
  },
]
