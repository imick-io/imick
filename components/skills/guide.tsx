import { Only } from "@/components/skills/audience"
import { FlowTabs } from "@/components/skills/flow-tabs"
import { RichText, SectionHeading } from "@/components/skills/primitives"
import type { Flow, FlowLayout, Guide, GuideBlock, GuideStep } from "@/lib/skills-handbook/types"
import { cn } from "@/lib/utils"

function BlockTitle({ children }: { children?: string }) {
  return children ? <h3 className="display-xs">{children}</h3> : null
}

function StepList({ steps }: { steps: GuideStep[] }) {
  return (
    <ol className="flex flex-col gap-4 [counter-reset:step]">
      {steps.map((step) => (
        <Only as="li" only={step.only} key={step.title} className="grid grid-cols-[1.5rem_1fr] gap-x-2 [counter-increment:step]">
          <span aria-hidden="true" className="pt-0.5 font-mono text-xs text-muted-foreground before:content-[counter(step)]" />
          <div className="flex min-w-0 flex-col gap-1.5">
            <p className="text-sm font-semibold">{step.title}</p>
            {step.cmd ? (
              <code className="w-fit max-w-full overflow-x-auto whitespace-nowrap rounded-md border border-border bg-muted px-2 py-1 font-mono text-[0.8rem]">
                {step.cmd}
              </code>
            ) : null}
            <p className="text-sm leading-relaxed text-muted-foreground">
              <RichText text={step.body} />
            </p>
          </div>
        </Only>
      ))}
    </ol>
  )
}

type Charts = { flows: Flow[]; layout: FlowLayout }

function Block({ block, charts }: { block: GuideBlock; charts?: Charts }) {
  switch (block.type) {
    case "flows": {
      const flows = block.ids.flatMap((id) => charts?.flows.filter((f) => f.id === id) ?? [])
      if (!flows.length || !charts) return null
      return (
        <div className="flex flex-col gap-4">
          <BlockTitle>{block.title}</BlockTitle>
          <FlowTabs flows={flows} layout={charts.layout} />
        </div>
      )
    }
    case "text":
      return (
        <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
          <RichText text={block.body} />
        </p>
      )
    case "note":
      return (
        <p className="max-w-3xl border-l-2 border-primary pl-4 text-sm leading-relaxed text-muted-foreground">
          <RichText text={block.body} />
        </p>
      )
    case "steps":
      return (
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 md:p-6">
          <BlockTitle>{block.title}</BlockTitle>
          <StepList steps={block.items} />
        </div>
      )
    case "columns":
      return (
        <div className="flex flex-col gap-4">
          <BlockTitle>{block.title}</BlockTitle>
          <div className="grid gap-4 lg:grid-cols-[repeat(auto-fit,minmax(22rem,1fr))]">
            {block.items.map((column) => (
              <Only only={column.only} key={column.title} className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5 md:p-6">
                <div className="flex flex-col gap-1 border-b border-border pb-4">
                  <p className="font-display text-lg font-bold">{column.title}</p>
                  {column.sub ? <p className="text-sm text-muted-foreground">{column.sub}</p> : null}
                </div>
                <StepList steps={column.steps} />
              </Only>
            ))}
          </div>
        </div>
      )
    case "cards":
      return (
        <div className="flex flex-col gap-4">
          <BlockTitle>{block.title}</BlockTitle>
          <div className="grid gap-4 md:grid-cols-3">
            {block.items.map((card) => (
              <div key={card.title} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-5">
                <p className="font-display text-base font-bold">{card.title}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <RichText text={card.body} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )
    case "table":
      return (
        <div className="flex flex-col gap-4">
          <BlockTitle>{block.title}</BlockTitle>
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-muted/60 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                <tr>
                  {block.columns.map((column) => (
                    <th key={column} className="px-4 py-3 font-medium">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, i) => (
                  <tr key={i} className="border-t border-border align-top">
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className={cn(
                          "px-4 py-3",
                          block.mono?.includes(j) ? "font-mono text-xs text-foreground" : j === 0 ? "font-medium" : "text-muted-foreground"
                        )}
                      >
                        <RichText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
    default:
      // A block kind this build doesn't know yet: skipped, not an error.
      return null
  }
}

export function GuideSection({ guide, charts }: { guide: Guide; charts?: Charts }) {
  return (
    <Only as="section" only={guide.only} id={guide.id} className="mx-auto flex w-full max-w-5xl scroll-mt-24 flex-col gap-8">
      <SectionHeading eyebrow={guide.eyebrow} title={guide.title}>
        {guide.lede ? <RichText text={guide.lede} /> : null}
      </SectionHeading>
      {guide.blocks.map((block, i) => (
        <Only key={i} only={block.only} className="contents">
          <Block block={block} charts={charts} />
        </Only>
      ))}
    </Only>
  )
}
