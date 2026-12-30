import { ArrowUpRight } from "lucide-react"
import { Link } from "react-router"

import { projects } from "@/data/projects"
import { resume } from "@/data/resume"

/** Everything in the story again, as an ordinary page: for a recruiter in a hurry, search, and screen readers. */
export function Details() {
  return (
    <>
      <section id="about" aria-labelledby="about-title" className="story-band bg-[var(--light)]">
        <h2 id="about-title" className="story-heading max-w-[22ch]">
          About
        </h2>
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <p className="max-w-[62ch] text-[19px] leading-relaxed">{resume.about.text}</p>
          <dl className="grid content-start gap-5">
            {resume.about.facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[15px] text-[var(--muted)]">{f.label}</dt>
                <dd className="text-[19px] font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="deployments" aria-labelledby="work-title" className="story-band bg-[var(--deep)] text-white">
        <h2 id="work-title" className="story-heading">
          Projects
        </h2>
        <ul className="mt-12 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <li key={p.title} className="flex flex-col">
              <img src={p.screen ?? p.media} alt={p.caption ? `Illustration of ${p.title}` : `Screenshot of ${p.title}`} width={960} height={547} loading="lazy" className="aspect-video w-full rounded-2xl object-cover" />
              <h3 className="mt-5 text-[26px] leading-tight font-semibold tracking-[-0.03em]">{p.title}</h3>
              <p className="mt-1 text-[15px] text-white/85">
                {p.meta}
                {p.caption && " · illustrated"}
              </p>
              <p className="mt-3 text-[16px] leading-relaxed">{p.description}</p>
              <p className="mt-3 text-[14px] text-white/85">{p.tags?.join(" · ")}</p>
              <p className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-4">
                {p.caseStudy && (
                  <Link to={p.caseStudy.href} className="story-link">
                    {p.caseStudy.label}
                  </Link>
                )}
                {p.link && (
                  <a href={p.link.href} target="_blank" rel="noreferrer" className="story-link">
                    {p.link.label}
                    <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                )}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
