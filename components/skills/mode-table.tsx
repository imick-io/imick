"use client"

import { useAudience } from "@/components/skills/audience"
import type { Handbook } from "@/lib/skills-handbook/types"
import { cn } from "@/lib/utils"

// The modes side by side. The columns of the flow selected are tinted.
export function ModeTable({ modes }: { modes: Handbook["modes"] }) {
  const { chosen } = useAudience()
  const selected = chosen("flow")?.modes ?? []
  const tint = (column: string) => selected.includes(column) && "bg-primary/[0.06]"
  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-muted/60 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Moment</th>
              {modes.columns.map((c) => (
                <th key={c} className={cn("px-4 py-3 font-medium", tint(c), selected.includes(c) && "text-foreground")}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {modes.rows.map((row) => (
              <tr key={row.moment} className="border-t border-border align-top">
                <td className="px-4 py-3 font-semibold">{row.moment}</td>
                {row.cells.map(([who, text], i) => (
                  <td
                    key={i}
                    className={cn("px-4 py-3", tint(modes.columns[i]), who === "you" && "font-medium text-primary", who === "none" && "text-muted-foreground")}
                  >
                    {text}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Cells in the accent colour wait on you; the rest are done for you.{selected.length ? " The tinted columns are the flow you selected." : ""}
      </p>
    </>
  )
}
