import type { Only, Selector } from "./types"

export type Selection = Record<string, string>

// What the address says, selector by selector; the default where it says
// nothing, or names an option that doesn't exist.
export function selectionFrom(search: string, selectors: Selector[]): Selection {
  const params = new URLSearchParams(search)
  return Object.fromEntries(
    selectors.map((selector) => {
      const asked = params.get(selector.id)
      if (selector.multiple) return [selector.id, asked === null ? selector.default : picked(asked, selector).join(",")]
      const known = selector.options.some((o) => o.id === asked)
      return [selector.id, known ? asked! : selector.default]
    })
  )
}

// The options ticked on a multiple selector, in the handbook's order.
export function picked(value: string, selector: Selector): string[] {
  const ids = value.split(",")
  return selector.options.map((o) => o.id).filter((id) => ids.includes(id))
}

// On a multiple selector a piece shows when any ticked option sees it, and
// when nothing is ticked.
// A piece shows unless a selector it names is set to an option it leaves out.
// A selector the handbook doesn't have hides nothing.
export function isFor(only: Only | undefined, selection: Selection, selectors: Selector[]): boolean {
  if (!only) return true
  return Object.entries(only).every(([id, options]) => {
    const selector = selectors.find((s) => s.id === id)
    if (!selector) return true
    if (selector.multiple) {
      const ticked = picked(selection[id] ?? "", selector)
      return !ticked.length || ticked.some((t) => options.includes(t))
    }
    const chosen = selector.options.find((o) => o.id === selection[id])
    return !chosen || chosen.all || options.includes(chosen.id)
  })
}
