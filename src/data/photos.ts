// Every picture on the home page is a screenshot of real work: the files live in public/projects.
// No stock photography. To change one, point its src at another screenshot.

export type Photo = { src: string; alt: string }

export const photos = {
  desk: { src: "/projects/orqen/judge-completed.jpg", alt: "Orqen judging a submission: 8 of 8 tests passed, 100 out of 100" },
  stage: { src: "/projects/orqen/problems.jpg", alt: "Orqen's practice archive of AI agent problems" },
  embed: { src: "/projects/proploy/sam-chat.jpg", alt: "Proploy's SAM asking a buyer follow-up questions about their team and tools" },
  spec: { src: "/projects/proploy/brief.jpg", alt: "A generated brief: summary, objectives, requirements and a shortlist" },
  build: { src: "/projects/orqen/submit.jpg", alt: "Orqen's editor: a problem statement beside the system prompt being written" },
  ship: { src: "/projects/veridoc/shipments.jpg", alt: "Veridoc's shipments table, each one sorted by what needs a person" },
  agents: { src: "/projects/proploy/ask-sam.jpg", alt: "Proploy's Ask SAM: describe the problem, get a shortlist and a brief" },
  documents: { src: "/projects/veridoc/confidence.jpg", alt: "Veridoc extracting a field with its confidence score" },
  distributed: { src: "/projects/orqen/judge-running.jpg", alt: "Orqen running a submission against its test cases" },
  voice: { src: "/projects/riverline.jpg", alt: "The Riverline voice agent" },
  storefront: { src: "/projects/dunne.jpg", alt: "The Dunne storefront" },
} satisfies Record<string, Photo>

export type PhotoKey = keyof typeof photos
