import { useEffect, useState } from "react"

import ContributionSkyline from "@/components/ui/contribution-skyline"
import snapshot from "@/data/contributions.json"
import { GITHUB_USER } from "@/data/resume"

// Low → high activity, roasted up the espresso palette: walnut through caramel and sand to cream.
const POSTCARD_PALETTE = {
  light: ["#a9b7d0", "#3a4d75", "#3a4d75", "#16213a"],
  dark: ["#111a2b", "#3a4d75", "#3a4d75", "#efebe2"],
}

type Contributions = typeof snapshot

/** Starts from the bundled snapshot, then swaps in today's calendar from /api/contributions. */
function useContributions() {
  const [data, setData] = useState<Contributions>(snapshot)
  useEffect(() => {
    let live = true
    fetch("/api/contributions")
      .then((r) => (r.ok ? (r.json() as Promise<Contributions>) : null))
      .then((d) => live && d?.days?.length && setData(d))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  return data
}

export function GithubSkyline() {
  const contributions = useContributions()
  return (
    <section
      id="commits"
      aria-labelledby="commits-title"
      className="w-full bg-[#070a12] px-5 py-32 text-[#efebe2] sm:px-10"
    >
      <div className="mx-auto w-full max-w-[980px]">
        <p className="text-[15px] font-medium text-[#a9b7d0]">Off the clock</p>
        <h2
          id="commits-title"
          className="mt-3 mb-14 font-display text-[clamp(2.25rem,4vw,3.25rem)] leading-[1.15] font-medium tracking-[-0.03em]"
        >
          Between deployments, I keep building
        </h2>
        <ContributionSkyline
          data={contributions.days}
          palette={POSTCARD_PALETTE}
          defaultView="3d"
          title={`${contributions.total.toLocaleString("en-IN")} contributions in the last year`}
          footer={
            <a
              href={`https://github.com/${GITHUB_USER}`}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#3a4d75] underline-offset-4 hover:text-[#a9b7d0]"
            >
              github.com/{GITHUB_USER}
            </a>
          }
        />
      </div>
    </section>
  )
}
