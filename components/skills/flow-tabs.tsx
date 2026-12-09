"use client"

import { useEffect, useState } from "react"

import { FlowChart } from "@/components/skills/flow-chart"
import { RichText } from "@/components/skills/primitives"
import { FilterChipButton } from "@/components/ui/filter-chip"
import type { Flow, FlowLayout } from "@/lib/skills-handbook/types"

const hashOf = (flow: Flow) => `flow-${flow.id}`

// One flowchart at a time, chosen by tab. The choice follows the address
// (#flow-fast), so a link to one flow opens on it.
export function FlowTabs({ flows, layout, initial }: { flows: Flow[]; layout: FlowLayout; initial?: string }) {
  const [selected, setSelected] = useState(flows.some((f) => f.id === initial) ? initial : flows[0]?.id)

  useEffect(() => {
    const fromHash = () => {
      const match = flows.find((f) => hashOf(f) === window.location.hash.slice(1))
      if (match) setSelected(match.id)
    }
    fromHash()
    window.addEventListener("hashchange", fromHash)
    return () => window.removeEventListener("hashchange", fromHash)
  }, [flows])

  const flow = flows.find((f) => f.id === selected) ?? flows[0]
  if (!flow) return null

  const pick = (next: Flow) => {
    setSelected(next.id)
    window.history.replaceState(null, "", `#${hashOf(next)}`)
  }

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Flows" className="flex flex-wrap gap-2">
        {flows.map((f) => (
          <FilterChipButton
            key={f.id}
            id={`tab-${hashOf(f)}`}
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
      <div id="flow-panel" role="tabpanel" aria-labelledby={`tab-${hashOf(flow)}`} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h3 className="display-xs">{flow.title}</h3>
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
            <RichText text={flow.description} />
          </p>
        </div>
        <FlowChart flow={flow} layout={layout} />
        {flow.note ? (
          <p className="max-w-3xl border-l-2 border-primary pl-4 text-sm leading-relaxed text-muted-foreground">
            <RichText text={flow.note} />
          </p>
        ) : null}
      </div>
    </div>
  )
}
