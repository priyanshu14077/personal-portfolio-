import { useEffect } from "react"

import { Details } from "@/components/story/details"
import { cssColors } from "@/components/story/palette"
import { Story } from "@/components/story/story"
import "@/components/story/story.css"

export default function HomePage() {
  // The page loads lazily, so the browser has already given up on a link like /#deployments.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])

  return (
    <main className="story overflow-x-clip" style={cssColors}>
      <Story />
      <Details />
    </main>
  )
}
