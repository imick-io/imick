"use client"

import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ComponentProps, type ElementType, type ReactNode } from "react"

import { FilterChipButton } from "@/components/ui/filter-chip"
import { isFor, picked, selectionFrom, type Selection } from "@/lib/skills-handbook/audience"
import type { Only as OnlyRule, Selector } from "@/lib/skills-handbook/types"
import { cn } from "@/lib/utils"

// The choice lives in the address, so a link carries it. The page is built
// once for everyone with the defaults; the address is read in the browser.
const CHANGED = "skills:audience"

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange)
  window.addEventListener(CHANGED, onChange)
  return () => {
    window.removeEventListener("popstate", onChange)
    window.removeEventListener(CHANGED, onChange)
  }
}

function write(params: URLSearchParams) {
  const query = params.toString()
  window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`)
  window.dispatchEvent(new Event(CHANGED))
}

const Selectors = createContext<Selector[]>([])

export function AudienceProvider({ selectors, children }: { selectors: Selector[]; children: ReactNode }) {
  return <Selectors.Provider value={selectors}>{children}</Selectors.Provider>
}

export function useAudience() {
  const selectors = useContext(Selectors)
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => ""
  )
  return useMemo(() => {
    const selection = selectionFrom(search, selectors)
    return {
      selectors,
      selection,
      chosen: (id: string) => selectors.find((s) => s.id === id)?.options.find((o) => o.id === selection[id]),
      shows: (only?: OnlyRule) => isFor(only, selection, selectors),
      // Any other value kept in the address, such as the open chart.
      param: (name: string) => new URLSearchParams(search).get(name),
      setParam: (name: string, value: string | null) => {
        const params = new URLSearchParams(window.location.search)
        if (value === null) params.delete(name)
        else params.set(name, value)
        write(params)
      },
      // Writes every selector, so the link says the whole choice.
      choose: (id: string, value: string) => {
        const params = new URLSearchParams(window.location.search)
        const next: Selection = { ...selectionFrom(window.location.search, selectors), [id]: value }
        for (const selector of selectors) params.set(selector.id, next[selector.id])
        write(params)
      },
      ticked: (selector: Selector) => picked(selection[selector.id] ?? "", selector),
      // Ticks or unticks one option of a multiple selector.
      toggle: (selector: Selector, option: string) => {
        const now = picked(selectionFrom(window.location.search, selectors)[selector.id] ?? "", selector)
        const next = now.includes(option) ? now.filter((id) => id !== option) : [...now, option]
        const params = new URLSearchParams(window.location.search)
        const all = { ...selectionFrom(window.location.search, selectors), [selector.id]: picked(next.join(","), selector).join(",") }
        for (const each of selectors) params.set(each.id, all[each.id])
        write(params)
      },
    }
  }, [search, selectors])
}

// Wraps a piece of the page that is not for every reader. It stays in the
// page, hidden, so the built page holds everything.
export function Only<T extends ElementType = "div">({
  only,
  as,
  className,
  ...props
}: { only?: OnlyRule; as?: T; className?: string } & Omit<ComponentProps<T>, "as" | "className">) {
  const { shows } = useAudience()
  const Tag: ElementType = as ?? "div"
  return <Tag className={cn(className, !shows(only) && "hidden")} {...props} />
}

function Checks({ selector, compact }: { selector: Selector; compact?: boolean }) {
  const { ticked, toggle } = useAudience()
  return (
    <div className={cn("flex gap-x-5 gap-y-2", compact ? "flex-wrap" : "flex-col")}>
      {selector.options.map((option) => (
        <label key={option.id} className="flex cursor-pointer items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-primary"
            checked={ticked(selector).includes(option.id)}
            onChange={() => toggle(selector, option.id)}
          />
          <span className="flex flex-col gap-0.5">
            <span className="leading-snug text-foreground">{option.label}</span>
            {option.sub && !compact ? <span className="text-xs leading-snug text-muted-foreground">{option.sub}</span> : null}
          </span>
        </label>
      ))}
    </div>
  )
}

function CopyLink() {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="w-fit text-xs font-medium text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        } catch {
          // No clipboard here: the address bar holds the same link.
        }
      }}
    >
      {copied ? "Link copied" : "Copy a link to this view"}
    </button>
  )
}

// The selectors as a column, for the sticky sidebar.
export function AudiencePanel() {
  const { selectors, selection, chosen, choose } = useAudience()
  if (!selectors.length) return null
  return (
    <div className="flex flex-col gap-5">
      {selectors.map((selector) =>
        selector.multiple ? (
          <fieldset key={selector.id} className="flex flex-col gap-2">
            <legend className="pb-2 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground">{selector.title}</legend>
            <Checks selector={selector} />
          </fieldset>
        ) : (
        <div key={selector.id} role="radiogroup" aria-labelledby={`pick-${selector.id}`} className="flex flex-col gap-2">
          <p id={`pick-${selector.id}`} className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
            {selector.title}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {selector.options.map((option) => (
              <FilterChipButton
                key={option.id}
                role="radio"
                aria-checked={selection[selector.id] === option.id}
                active={selection[selector.id] === option.id}
                className="h-7 px-3 text-[13px]"
                onClick={() => choose(selector.id, option.id)}
              >
                {option.label}
              </FilterChipButton>
            ))}
          </div>
          {chosen(selector.id)?.sub ? <p className="text-xs leading-snug text-muted-foreground">{chosen(selector.id)!.sub}</p> : null}
        </div>
        )
      )}
      <CopyLink />
    </div>
  )
}

// The same selectors as one row of menus, for screens with no room for a sidebar.
export function AudienceBar({ className }: { className?: string }) {
  const { selectors, selection, choose } = useAudience()
  if (!selectors.length) return null
  return (
    <div className={cn("rounded-lg border border-border bg-background/95 p-3 shadow-sm backdrop-blur", className)}>
      <div className="grid grid-cols-3 gap-2">
        {selectors.filter((s) => !s.multiple).map((selector) => (
          <label key={selector.id} className="flex min-w-0 flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">{selector.title}</span>
            <select
              value={selection[selector.id]}
              onChange={(event) => choose(selector.id, event.target.value)}
              className="h-9 w-full min-w-0 rounded-md border border-border bg-card px-2 text-sm text-foreground"
            >
              {selector.options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {selectors.filter((s) => s.multiple).map((selector) => (
        <div key={selector.id} className="pt-3">
          <Checks selector={selector} compact />
        </div>
      ))}
    </div>
  )
}
