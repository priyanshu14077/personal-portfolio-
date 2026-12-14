import * as React from "react"

// Mermaid's "base" theme, coloured from the palette in src/index.css. Loaded only when a diagram renders.
const themeVariables = {
  fontFamily: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
  fontSize: "18px",
  background: "#efebe2",
  primaryColor: "#e0dacd",
  primaryTextColor: "#16213a",
  primaryBorderColor: "#16213a",
  secondaryColor: "#a9b7d0",
  secondaryTextColor: "#16213a",
  secondaryBorderColor: "#16213a",
  tertiaryColor: "#efebe2",
  tertiaryTextColor: "#16213a",
  tertiaryBorderColor: "#16213a",
  lineColor: "#16213a",
  textColor: "#16213a",
  mainBkg: "#e0dacd",
  nodeBorder: "#16213a",
  clusterBkg: "#efebe2",
  clusterBorder: "#a9b7d0",
  edgeLabelBackground: "#efebe2",
  noteBkgColor: "#e0dacd",
  noteTextColor: "#16213a",
  noteBorderColor: "#3a4d75",
  actorBkg: "#e0dacd",
  actorBorder: "#16213a",
  actorTextColor: "#16213a",
  actorLineColor: "#16213a",
  signalColor: "#16213a",
  signalTextColor: "#16213a",
  labelBoxBkgColor: "#e0dacd",
  labelBoxBorderColor: "#16213a",
  labelTextColor: "#16213a",
  loopTextColor: "#16213a",
  activationBkgColor: "#a9b7d0",
  activationBorderColor: "#16213a",
  sequenceNumberColor: "#efebe2",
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
