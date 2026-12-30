import { ArrowUpRight } from "lucide-react"
import { Link } from "react-router"

import { projects } from "@/data/projects"
import { BOOKING_URL, certificates, resume } from "@/data/resume"
import { aiAndBackend, cloudDataAndFrontend } from "@/data/stack"
import { formatDate, posts } from "@/lib/blog"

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

      <section id="journey" aria-labelledby="journey-title" className="story-band bg-[var(--mid)]">
        <h2 id="journey-title" className="story-heading">
          {resume.routeTitle}
        </h2>
        <ol className="mt-10">
          {[...resume.route].reverse().map((r) => (
            <li key={r.org} className="grid gap-x-10 gap-y-2 border-t-2 border-[var(--ink)] py-7 md:grid-cols-[1fr_1.4fr]">
              <div>
                <h3 className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">{r.org}</h3>
                <p className="mt-1">{r.title}</p>
                <p>{r.year}</p>
              </div>
              <p className="max-w-[58ch] text-[18px] leading-relaxed">{r.text}</p>
            </li>
          ))}
        </ol>
        <h2 id="kit" className="story-heading mt-16">
          Tech stack
        </h2>
        <ul className="mt-8 flex flex-wrap gap-2.5">
          {[...aiAndBackend, ...cloudDataAndFrontend].map((t) => (
            <li key={t.name} className="flex items-center gap-2 rounded-full bg-[var(--light)] px-4 py-2.5 font-medium">
              {t.icon && (
                <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
                  <path d={t.icon.path} />
                </svg>
              )}
              {t.name}
            </li>
          ))}
        </ul>
      </section>

      <section id="certifications" aria-labelledby="certs-title" className="story-band bg-[var(--light)]">
        <h2 id="certs-title" className="story-heading">
          Certifications
        </h2>
        <ul className="mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-6">
          {certificates.map((c) => (
            <li key={c.name} className={c.verify ? "lg:col-span-2" : "self-end lg:col-span-3"}>
              <img src={c.image} alt={`${c.name} certificate, issued to ${resume.name}`} width={1000} height={c.verify ? 681 : 707} loading="lazy" className="w-full" />
              <h3 className="mt-4 text-[21px] leading-tight font-semibold tracking-[-0.025em] text-balance">{c.name}</h3>
              <p className="mt-1 text-[16px]">
                {c.from}, {c.date}
              </p>
              {c.verify && (
                <a href={c.verify} target="_blank" rel="noreferrer" aria-label={`Verify ${c.name}`} className="story-link mt-1">
                  Verify
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section id="writing" aria-labelledby="writing-title" className="story-band bg-[var(--soft)]">
        <h2 id="writing-title" className="story-heading">
          Writing
        </h2>
        <ul className="mt-10">
          {posts.slice(0, 6).map((p) => (
            <li key={p.slug} className="border-t-2 border-[var(--ink)]">
              <Link to={`/blog/${p.slug}`} className="group grid gap-x-10 gap-y-1 py-6 md:grid-cols-[1.4fr_1fr]">
                <span className="text-[24px] leading-tight font-semibold tracking-[-0.025em] text-balance underline-offset-4 group-hover:underline">{p.title}</span>
                <span className="text-[16px]">
                  {formatDate(p.date)} · {p.readingMinutes} min read
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/blog" className="story-link mt-6">
          All posts
        </Link>
      </section>

      <footer id="contact" className="story-band bg-[var(--ink)] text-[var(--paper)]">
        <h2 className="story-heading max-w-[18ch]">Start a project</h2>
        <p className="mt-8 flex flex-wrap items-center gap-4">
          <a href={BOOKING_URL} target="_blank" rel="noreferrer" className="bg-[var(--accent-soft)] px-6 py-4 font-semibold text-[var(--ink)]">
            Book a call
          </a>
          <a href={`mailto:${resume.email}`} className="story-link text-[18px]">
            {resume.email}
          </a>
        </p>
        <p className="mt-16 flex flex-wrap gap-x-7 gap-y-2">
          {resume.links.slice(1).map((l) => (
            <a key={l.label} href={l.url} target="_blank" rel="noreferrer" className="story-link">
              {l.label}
            </a>
          ))}
          <Link to="/blog" className="story-link">Blog</Link>
          <Link to="/now" className="story-link">Now</Link>
          <Link to="/uses" className="story-link">Uses</Link>
        </p>
        <p className="mt-6 text-[15px] text-[var(--paper)]/75">
          {resume.name} · {resume.location}
        </p>
      </footer>
    </>
  )
}
