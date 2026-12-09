import { describe, expect, it } from "vitest"

import fallback from "./handbook.fallback.json"
import { isFor, selectionFrom } from "./audience"
import { drawEdges, evaluate, placeNodes } from "./flow-geometry"
import { installClosure, isUsableHandbook } from "./index"
import type { Flow, FlowLayout, Handbook, Selector } from "./types"

const layout: FlowLayout = {
  width: 980,
  nodeWidth: 196,
  top: 76,
  row: 92,
  nodeHeight: 58,
  nodeHeightWithPills: 78,
}

const flow: Flow = {
  id: "test",
  title: "Test",
  description: "",
  rows: 2,
  columns: { left: 100, right: 400 },
  lanes: [],
  nodes: {
    a: { col: "left", row: 0, lane: "you", title: "A" },
    b: { col: "right", row: 1, lane: "loop", title: "B", pills: [{ role: "agent", label: "x" }] },
  },
  edges: [],
}

describe("flow geometry", () => {
  const nodes = placeNodes(flow, layout)

  it("places nodes on their column and row", () => {
    expect(nodes.a).toMatchObject({ x: 2, y: 76, w: 196, h: 58 })
    expect(nodes.b).toMatchObject({ x: 302, y: 168, h: 78 })
  })

  it("resolves anchors, offsets, rows and midpoints", () => {
    expect(evaluate("a.cx", nodes, layout)).toBe(100)
    expect(evaluate("a.B", nodes, layout)).toBe(134)
    expect(evaluate("b.cx-50", nodes, layout)).toBe(350)
    expect(evaluate("b.cy+12", nodes, layout)).toBe(219)
    expect(evaluate("row1", nodes, layout)).toBe(197)
    expect(evaluate("mid(a.cx,b.cx)", nodes, layout)).toBe(250)
    expect(evaluate("mid(a.B,mid(a.cx,b.cx))", nodes, layout)).toBe(192)
    expect(evaluate(870, nodes, layout)).toBe(870)
  })

  it("rejects what it can't resolve", () => {
    expect(() => evaluate("c.cx", nodes, layout)).toThrow(/Unknown node/)
    expect(() => evaluate("a.middle", nodes, layout)).toThrow(/Unknown flow expression/)
  })
})

describe("the bundled handbook", () => {
  const handbook = fallback as unknown as Handbook

  it("is usable, and every flowchart draws", () => {
    expect(isUsableHandbook(handbook)).toBe(true)
    for (const f of handbook.flows) {
      const edges = drawEdges(f, placeNodes(f, handbook.flowLayout), handbook.flowLayout)
      expect(edges.length).toBe(f.edges.length)
    }
  })

  it("has no em-dash", () => {
    expect(JSON.stringify(handbook)).not.toContain(String.fromCharCode(0x2014))
  })

  it("links only to skills it lists", () => {
    const names = new Set(handbook.skills.map((s) => s.name))
    for (const s of handbook.skills) {
      for (const n of [...s.uses, ...s.next]) expect(names, `${s.name} → ${n}`).toContain(n)
    }
  })

  it("rejects a file the page can't draw", () => {
    expect(isUsableHandbook(null)).toBe(false)
    expect(isUsableHandbook({ ...handbook, skills: undefined })).toBe(false)
    const broken = structuredClone(handbook)
    broken.flows[0].edges[0].points[0] = ["nowhere.cx", 0]
    expect(isUsableHandbook(broken)).toBe(false)
  })

  it("follows what a skill loads, transitively", () => {
    const closure = installClosure("dig", handbook.skills)
    expect(closure).toContain("research")
    expect(closure).not.toContain("dig")
  })
})

describe("the selectors", () => {
  const selectors: Selector[] = [
    { id: "product", title: "Product", default: "greenfield", options: [{ id: "greenfield", label: "G" }, { id: "brownfield", label: "B" }] },
    { id: "team", title: "Team", default: "all", options: [{ id: "all", label: "All", all: true }, { id: "product", label: "P" }, { id: "backend", label: "B" }] },
  ]

  it("reads the address, and falls back to the default", () => {
    expect(selectionFrom("?product=brownfield&team=backend", selectors)).toEqual({ product: "brownfield", team: "backend" })
    expect(selectionFrom("?product=nope", selectors)).toEqual({ product: "greenfield", team: "all" })
    expect(selectionFrom("", selectors)).toEqual({ product: "greenfield", team: "all" })
  })

  it("shows a piece to the options it names, and everything to an `all` option", () => {
    const design = { team: ["product"] }
    expect(isFor(design, { product: "greenfield", team: "all" }, selectors)).toBe(true)
    expect(isFor(design, { product: "greenfield", team: "product" }, selectors)).toBe(true)
    expect(isFor(design, { product: "greenfield", team: "backend" }, selectors)).toBe(false)
    expect(isFor({ product: ["brownfield"], team: ["backend"] }, { product: "greenfield", team: "backend" }, selectors)).toBe(false)
    expect(isFor(undefined, { product: "greenfield", team: "backend" }, selectors)).toBe(true)
    expect(isFor({ unknown: ["x"] }, { product: "greenfield", team: "backend" }, selectors)).toBe(true)
  })

  it("ticks any number of options on a multiple selector", () => {
    const role: Selector = { id: "role", title: "Role", multiple: true, default: "a,b", options: [{ id: "a", label: "A" }, { id: "b", label: "B" }] }
    expect(selectionFrom("", [role])).toEqual({ role: "a,b" })
    expect(selectionFrom("?role=b,nope", [role])).toEqual({ role: "b" })
    expect(selectionFrom("?role=", [role])).toEqual({ role: "" })
    expect(isFor({ role: ["a"] }, { role: "b" }, [role])).toBe(false)
    expect(isFor({ role: ["a"] }, { role: "a,b" }, [role])).toBe(true)
    expect(isFor({ role: ["a"] }, { role: "" }, [role])).toBe(true)
  })

  it("names only options and flows the bundled handbook has", () => {
    const handbook = fallback as unknown as Handbook
    for (const selector of handbook.selectors ?? []) {
      for (const id of selector.default.split(",")) expect(selector.options.map((o) => o.id)).toContain(id)
      for (const option of selector.options) {
        if (option.flow) expect(handbook.flows.map((f) => f.id)).toContain(option.flow)
        for (const mode of option.modes ?? []) expect(handbook.modes.columns).toContain(mode)
      }
    }
  })
})
