// The shape of docs/handbook.json in imick-io/skills, generated there by
// `sync.py regen`. The /skills page renders it as is.

export type LabelRole = "what" | "agent" | "human" | "plan" | "loop" | "park"

export type StageTag = { cmd: string } | { label: string; role: LabelRole }

export type JourneyStep =
  | { label: string; role: LabelRole }
  | { via: string }
  | { end: string }

// Who a piece of the page is for: selector id to the option ids that see it
// ({ team: ["product", "frontend"] }). An option marked `all` sees everything.
export type Only = Record<string, string[]>

export type SelectorOption = {
  id: string
  label: string
  sub?: string
  // This option shows every piece, whatever its `only` says.
  all?: boolean
  // On the flow selector: the flowchart it opens, and its columns in the modes table.
  flow?: string
  modes?: string[]
}

// A choice the reader makes once for the whole page, kept in the address
// (?product=brownfield&flow=fast&team=backend).
// With `multiple`, the reader ticks any number of options and the value is
// their ids joined by commas (?role=contributor,builder).
export type Selector = { id: string; title: string; default: string; multiple?: boolean; options: SelectorOption[] }

// A flowchart coordinate: a number, a node anchor ("build.cy", "triage.cx-50"),
// the middle of a row ("row9"), or the midpoint of two ("mid(a,b)").
export type FlowExpr = string | number

export type FlowNode = {
  col: string
  row: number
  lane: string
  title?: string
  cmd?: string
  sub?: string
  pills?: { role: LabelRole; label: string }[]
  // A step that can be skipped: drawn with a dashed border.
  optional?: boolean
  // Faded for a reader it is not for.
  only?: Only
}

export type FlowEdge = {
  points: [FlowExpr, FlowExpr][]
  label?: string
  at?: [FlowExpr, FlowExpr]
  dash?: boolean
  join?: boolean
}

export type FlowLane = {
  name: string
  sub: string
  x: number
  width: number
  tone: "you" | "loop" | "gh"
}

export type Flow = {
  id: string
  // The short name on the flow's tab; the title when absent.
  tab?: string
  title: string
  description: string
  note?: string
  rows: number
  columns: Record<string, number>
  lanes: FlowLane[]
  nodes: Record<string, FlowNode>
  edges: FlowEdge[]
}

export type FlowLayout = {
  width: number
  nodeWidth: number
  top: number
  row: number
  nodeHeight: number
  nodeHeightWithPills: number
}

// A guide is a hand-written section the page draws from generic blocks, so a
// new topic in the skills repo needs no change here. Text marks code with
// backticks, as everywhere in the handbook.
export type GuideStep = { title: string; body: string; cmd?: string; only?: Only }

export type GuideBlock = { only?: Only } & (
  | { type: "text"; body: string }
  | { type: "note"; body: string }
  | { type: "steps"; title?: string; items: GuideStep[] }
  | { type: "columns"; title?: string; items: { title: string; sub?: string; steps: GuideStep[]; only?: Only }[] }
  // Flowcharts drawn here, one tab each, and left out of the Flows section.
  | { type: "flows"; title?: string; ids: string[] }
  | { type: "cards"; title?: string; items: { title: string; body: string }[] }
  // `mono` lists the columns set in the code face.
  | { type: "table"; title?: string; columns: string[]; rows: string[][]; mono?: number[] }
)

export type Guide = {
  id: string
  nav: string
  // The id of the section this guide follows: "use", "flows", "stages",
  // "labels", "modes", "skills", "branches", or another guide's id.
  after: string
  eyebrow: string
  title: string
  lede?: string
  only?: Only
  blocks: GuideBlock[]
}

export type SkillRun = "you" | "auto" | "loop"

export type Skill = {
  name: string
  group: string
  summary: string
  description: string
  runs: SkillRun[]
  uses: string[]
  next: string[]
  source: string
  url: string
}

export type Handbook = {
  repo: string
  intro: {
    title: string
    lede: string
    principles: { tone: "human" | "agent" | "park"; title: string; body: string }[]
  }
  install: { steps: { title: string; command: string }[] }
  flows: Flow[]
  // The flow whose tab is open first; the first flow when absent.
  defaultFlow?: string
  flowLayout: FlowLayout
  stages: { title: string; who: string; body: string; points?: (string | { text: string; only?: Only })[]; only?: Only; tags: StageTag[] }[]
  labels: {
    name: string
    role: LabelRole
    kind: string
    means: string
    setBy: string
    next: string
  }[]
  // The highlighted note above the labels table: who sets labels, and the few
  // that stay yours.
  labelNote?: { title: string; body: string; yours: { label: string; role: LabelRole; when: string }[] }
  journeys: { title: string; steps: JourneyStep[]; alt?: JourneyStep[]; note?: string }[]
  modes: {
    title?: string
    columns: string[]
    rows: { moment: string; cells: [string, string][] }[]
    notes: { tone: string; title: string; body: string }[]
    settings: string
  }
  groups: { id: string; title: string; description: string }[]
  skills: Skill[]
  branches: { branch: string; holds: string; mergesInto: string }[]
  settings: { file: string; says: string }[]
  guides?: Guide[]
  selectors?: Selector[]
}
