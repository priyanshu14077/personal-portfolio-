import { BookOpen, Home, Layers, Route, User, type LucideIcon } from "lucide-react"

import { scrollToId } from "@/components/espresso/motion"

type Stop = { id: string; label: string; icon: LucideIcon }

const STOPS: Stop[] = [
  { id: "top", label: "Home", icon: Home },
  { id: "work", label: "Field record", icon: Layers },
  { id: "about", label: "The engineer", icon: User },
  { id: "journey", label: "Field log", icon: Route },
  { id: "writing", label: "Field notes", icon: BookOpen },
]

export function EspressoNav({ name }: { name: string }) {
  return (
    <a
      data-logo
      href="#top"
      onClick={(e) => {
        e.preventDefault()
        scrollToId("top")
      }}
      className="fixed top-0 left-0 z-50 flex h-[60px] items-center px-5 font-display text-[clamp(14px,1.25vw,18px)] font-semibold tracking-[-0.03em] text-paper uppercase opacity-0 mix-blend-difference sm:h-[68px] sm:px-[2.2vw]"
    >
      {name}
    </a>
  )
}

export { STOPS }
