import { useEffect, useState } from "react"

import ContributionSkyline from "@/components/ui/contribution-skyline"
import snapshot from "@/data/contributions.json"
import { GITHUB_USER } from "@/data/resume"

// Low → high activity, roasted up the espresso palette: walnut through caramel and sand to cream.
const POSTCARD_PALETTE = {
  light: ["#d2b99a", "#a87b56", "#684735", "#38271f"],
  dark: ["#3a281e", "#684735", "#a87b56", "#f3e9d9"],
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
      className="w-full bg-[#0d0a08] px-5 py-32 text-[#f3e9d9] sm:px-10"
    >
      <div className="mx-auto w-full max-w-[980px]">
        <p className="text-[15px] font-medium text-[#d2b99a]">Off the clock</p>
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
              className="underline decoration-[#8b5e3c] underline-offset-4 hover:text-[#d2b99a]"
            >
              github.com/{GITHUB_USER}
            </a>
          }
        />
      </div>
    </section>
  )
}
