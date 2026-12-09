import type { Only, Selector } from "./types"

export type Selection = Record<string, string>

// What the address says, selector by selector; the default where it says
// nothing, or names an option that doesn't exist.
export function selectionFrom(search: string, selectors: Selector[]): Selection {
  const params = new URLSearchParams(search)
  return Object.fromEntries(
    selectors.map((selector) => {
      const asked = params.get(selector.id)
      const known = selector.options.some((o) => o.id === asked)
      return [selector.id, known ? asked! : selector.default]
    })
  )
}

// A piece shows unless a selector it names is set to an option it leaves out.
// A selector the handbook doesn't have hides nothing.
export function isFor(only: Only | undefined, selection: Selection, selectors: Selector[]): boolean {
  if (!only) return true
  return Object.entries(only).every(([id, options]) => {
    const selector = selectors.find((s) => s.id === id)
    if (!selector) return true
    const chosen = selector.options.find((o) => o.id === selection[id])
    return !chosen || chosen.all || options.includes(chosen.id)
  })
}
