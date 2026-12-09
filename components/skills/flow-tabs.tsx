"use client"

import { useAudience } from "@/components/skills/audience"
import { FlowChart } from "@/components/skills/flow-chart"
import { RichText } from "@/components/skills/primitives"
import { FilterChipButton } from "@/components/ui/filter-chip"
import type { Flow, FlowLayout } from "@/lib/skills-handbook/types"

// One flowchart at a time, chosen by tab. The flow selector opens its own
// chart; any other tab is kept in the address as ?chart=, so a link opens on it.
export function FlowTabs({ flows, layout, initial }: { flows: Flow[]; layout: FlowLayout; initial?: string }) {
  const { selectors, chosen, shows, param, choose, setParam } = useAudience()
  const modes = selectors.find((s) => s.id === "flow")?.options.filter((o) => o.flow) ?? []
  const wanted = param("chart") ?? chosen("flow")?.flow ?? initial
  const flow = flows.find((f) => f.id === wanted) ?? flows[0]
  if (!flow) return null

  const pick = (next: Flow) => {
    const mode = modes.find((o) => o.flow === next.id)
    if (mode) choose("flow", mode.id)
    else setParam("chart", next.id)
  }
  const faded = Object.entries(flow.nodes)
    .filter(([, node]) => !shows(node.only))
    .map(([id]) => id)

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Flows" className="flex flex-wrap gap-2">
        {flows.map((f) => (
          <FilterChipButton
            key={f.id}
            id={`tab-flow-${f.id}`}
            role="tab"
            aria-selected={f.id === flow.id}
            aria-controls="flow-panel"
            active={f.id === flow.id}
            onClick={() => pick(f)}
          >
            {f.tab ?? f.title}
          </FilterChipButton>
        ))}
      </div>
      <div id="flow-panel" role="tabpanel" aria-labelledby={`tab-flow-${flow.id}`} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h3 className="display-xs">{flow.title}</h3>
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
            <RichText text={flow.description} />
          </p>
        </div>
        <FlowChart flow={flow} layout={layout} faded={faded} />
        {faded.length ? (
          <p className="text-sm text-muted-foreground">The faded steps are design work: not for the team you selected.</p>
        ) : null}
        {flow.note ? (
          <p className="max-w-3xl border-l-2 border-primary pl-4 text-sm leading-relaxed text-muted-foreground">
            <RichText text={flow.note} />
          </p>
        ) : null}
      </div>
    </div>
  )
}
