import type * as React from "react"

import { BlogNav } from "@/components/blog/blog-nav"
import { SiteFooter } from "@/components/portfolio/site-footer"

/**
 * Every blog page opens like the home page does: a dark-roast masthead with a warm glow, then paper.
 * `masthead` is the dark part (intro or post title); children sit on the paper.
 */
export function BlogPage({ masthead, children }: { masthead: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="w-full overflow-x-clip">
      <header className="relative overflow-hidden bg-deep">
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[85%] bg-[radial-gradient(60%_75%_at_50%_100%,rgba(58, 77, 117,0.45)_0%,rgba(22, 33, 58,0.18)_45%,transparent_75%)]"
        />
        <div className="relative">
          <BlogNav />
          <div className="mx-auto max-w-6xl px-5 pt-16 pb-24 sm:px-10 md:pt-20 md:pb-28">{masthead}</div>
        </div>
      </header>
      <main className="paper-grain relative px-5 pt-16 pb-12 sm:px-10">
        <div className="relative mx-auto max-w-6xl">{children}</div>
      </main>
      <SiteFooter />
    </div>
  )
}
