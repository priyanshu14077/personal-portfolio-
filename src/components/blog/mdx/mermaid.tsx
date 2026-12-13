import * as React from "react"

// Mermaid's "base" theme, coloured from the palette in src/index.css. Loaded only when a diagram renders.
const themeVariables = {
  fontFamily: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
  fontSize: "18px",
  background: "#f3e9d9",
  primaryColor: "#e8dac3",
  primaryTextColor: "#38271f",
  primaryBorderColor: "#38271f",
  secondaryColor: "#d2b99a",
  secondaryTextColor: "#38271f",
  secondaryBorderColor: "#38271f",
  tertiaryColor: "#f3e9d9",
  tertiaryTextColor: "#38271f",
  tertiaryBorderColor: "#38271f",
  lineColor: "#38271f",
  textColor: "#38271f",
  mainBkg: "#e8dac3",
  nodeBorder: "#38271f",
  clusterBkg: "#f3e9d9",
  clusterBorder: "#d2b99a",
  edgeLabelBackground: "#f3e9d9",
  noteBkgColor: "#e8dac3",
  noteTextColor: "#38271f",
  noteBorderColor: "#8b5e3c",
  actorBkg: "#e8dac3",
  actorBorder: "#38271f",
  actorTextColor: "#38271f",
  actorLineColor: "#38271f",
  signalColor: "#38271f",
  signalTextColor: "#38271f",
  labelBoxBkgColor: "#e8dac3",
  labelBoxBorderColor: "#38271f",
  labelTextColor: "#38271f",
  loopTextColor: "#38271f",
  activationBkgColor: "#d2b99a",
  activationBorderColor: "#38271f",
  sequenceNumberColor: "#f3e9d9",
}

let ready: Promise<typeof import("mermaid").default> | undefined

function loadMermaid() {
  // Mermaid sizes boxes by measuring text, so measure with Space Grotesk loaded or labels get clipped.
  const fonts = document.fonts.load('18px "Space Grotesk"').catch(() => undefined)
  ready ??= Promise.all([import("mermaid"), fonts]).then(([{ default: mermaid }]) => {
    mermaid.initialize({ startOnLoad: false, theme: "base", themeVariables, securityLevel: "strict" })
    return mermaid
  })
  return ready
}

/** A Mermaid diagram: `<Mermaid chart={\`graph LR ...\`} />`. */
export function Mermaid({ chart, label }: { chart: string; label?: string }) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const [svg, setSvg] = React.useState<string>()
  const [error, setError] = React.useState<string>()

  React.useEffect(() => {
    let cancelled = false
    loadMermaid()
      .then((mermaid) => mermaid.render(`mermaid-${id}`, chart.trim()))
      .then(({ svg }) => {
        if (!cancelled) setSvg(svg)
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e))
      })
    return () => {
      cancelled = true
    }
  }, [chart, id])

  if (error) {
    return (
      <pre className="my-7 overflow-x-auto rounded-sm border border-accent bg-accent/12 p-4 text-[13px] text-ink">
        Diagram failed to render: {error}
      </pre>
    )
  }
  return (
    <div
      role="img"
      aria-label={label ?? "Diagram"}
      className="mermaid my-7 flex min-h-24 justify-center overflow-x-auto rounded-md border border-ink/15 bg-paper-dim/50 p-4"
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    >
      {svg ? undefined : <span className="self-center text-[14px] text-ink/50">Drawing diagram…</span>}
    </div>
  )
}
