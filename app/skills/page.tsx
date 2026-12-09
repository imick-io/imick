import type { Metadata } from "next"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon, GithubIcon } from "@hugeicons/core-free-icons"

import { AudienceBar, AudiencePanel, AudienceProvider, Only } from "@/components/skills/audience"
import { FlowTabs } from "@/components/skills/flow-tabs"
import { GuideSection } from "@/components/skills/guide"
import { LabelTable } from "@/components/skills/label-table"
import { ModeTable } from "@/components/skills/mode-table"
import { Command, LabelChip, RichText, SectionHeading } from "@/components/skills/primitives"
import { SkillsBrowser } from "@/components/skills/skills-browser"
import { CardFeature } from "@/components/ui/brand/card-feature"
import { siteConfig } from "@/lib/config"
import { getHandbook, HANDBOOK_SOURCE } from "@/lib/skills-handbook"
import type { Guide, JourneyStep, StageTag } from "@/lib/skills-handbook/types"
import { cn } from "@/lib/utils"

// The handbook data is fetched with a one-day revalidation; the page follows.
export const revalidate = 86400

const description =
  "My agent skills for Claude Code: how they take an idea to merged code, the GitHub labels they work with, the agent loop's modes, and which skill uses which."

export const metadata: Metadata = {
  title: "Skills",
  description,
  alternates: { canonical: "/skills" },
  openGraph: {
    type: "website",
    url: "/skills",
    siteName: siteConfig.handle,
    title: "Agent skills handbook",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Agent skills handbook",
    description,
  },
}

const SECTIONS = [
  { id: "use", title: "Use it" },
  { id: "flows", title: "Flows" },
  { id: "stages", title: "Stages" },
  { id: "labels", title: "Labels" },
  { id: "modes", title: "Modes" },
  { id: "skills", title: "Skills" },
  { id: "branches", title: "Branches" },
]

// Guides slot in after the section, or the guide, each one names. One that
// names nothing on the page goes last, so no guide is ever dropped.
function placeGuides(guides: Guide[]) {
  const after = new Map<string, Guide[]>()
  const order: { id: string; title: string; only?: Guide["only"] }[] = []
  const placed = new Set<string>()
  const follow = (id: string) => {
    for (const guide of guides.filter((g) => g.after === id && !placed.has(g.id))) {
      placed.add(guide.id)
      order.push({ id: guide.id, title: guide.nav, only: guide.only })
      follow(guide.id)
    }
  }
  for (const section of SECTIONS) {
    order.push(section)
    const start = order.length
    follow(section.id)
    after.set(section.id, order.slice(start).map((o) => guides.find((g) => g.id === o.id)!))
  }
  const rest = guides.filter((g) => !placed.has(g.id))
  for (const guide of rest) order.push({ id: guide.id, title: guide.nav, only: guide.only })
  after.set("end", rest)
  return { after, order }
}

const TONE_BORDER: Record<string, string> = {
  human: "border-primary",
  agent: "border-foreground",
  park: "border-muted-foreground/50",
  loop: "border-primary",
}

function Tag({ tag }: { tag: StageTag }) {
  return "cmd" in tag ? <Command>{tag.cmd}</Command> : <LabelChip role={tag.role}>{tag.label}</LabelChip>
}

function Steps({ steps }: { steps: JourneyStep[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {steps.map((step, i) => {
        const next = steps[i + 1]
        if ("label" in step) {
          return (
            <span key={i} className="inline-flex items-center gap-2">
              <LabelChip role={step.role}>{step.label}</LabelChip>
              {next && "label" in next ? <span className="text-muted-foreground">→</span> : null}
            </span>
          )
        }
        if ("end" in step) {
          return (
            <span key={i} className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
              {step.end}
            </span>
          )
        }
        return (
          <span key={i} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            → <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground/80">{step.via}</span> →
          </span>
        )
      })}
    </div>
  )
}

export default async function SkillsPage() {
  const handbook = await getHandbook()
  const repoUrl = `https://github.com/${handbook.repo}`
  const { after, order } = placeGuides(handbook.guides ?? [])
  const charts = { flows: handbook.flows, layout: handbook.flowLayout }
  const guidesAfter = (id: string) => (after.get(id) ?? []).map((guide) => <GuideSection key={guide.id} guide={guide} charts={charts} />)
  // A chart a guide draws is left out of the Flows section.
  const drawnInGuides = new Set((handbook.guides ?? []).flatMap((g) => g.blocks.flatMap((b) => (b.type === "flows" ? b.ids : []))))
  const mainFlows = handbook.flows.filter((f) => !drawnInGuides.has(f.id))

  return (
    <AudienceProvider selectors={handbook.selectors ?? []}>
    <div className="mx-auto flex w-full max-w-[86rem] gap-10 px-6 py-16 md:py-24">
      <aside className="hidden w-60 shrink-0 xl:block">
        <div className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col gap-6 overflow-y-auto pb-4 pr-2">
          <AudiencePanel />
          <nav aria-label="On this page" className="flex flex-col gap-0.5 border-t border-border pt-4">
            <p className="pb-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground">On this page</p>
            {order.map((s) => (
              <Only as="a" only={s.only} key={s.id} href={`#${s.id}`} className="block py-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
                {s.title}
              </Only>
            ))}
          </nav>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-20 md:gap-24">
      <header className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">Open source · {handbook.repo}</p>
            <h1 className="display-md max-w-3xl">{handbook.intro.title}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-5">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <HugeiconsIcon icon={GithubIcon} size={16} />
              GitHub
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <a
              href={`${repoUrl}/blob/main/CHANGELOG.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Changelog
            </a>
          </div>
        </div>
        <p className="max-w-3xl text-base leading-relaxed md:text-lg">{handbook.intro.lede}</p>
        <div className="grid gap-6 pt-2 md:grid-cols-3">
          {handbook.intro.principles.map((p) => (
            <div key={p.title} className={cn("flex flex-col gap-1 border-t-2 pt-3", TONE_BORDER[p.tone] ?? "border-border")}>
              <p className="font-display text-base font-bold">{p.title}</p>
              <p className="text-sm text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
        <nav aria-label="On this page" className="flex flex-wrap gap-2 pt-2 xl:hidden">
          {order.map((s) => (
            <Only
              as="a"
              only={s.only}
              key={s.id}
              href={`#${s.id}`}
              className="inline-flex h-8 items-center rounded-pill border border-border bg-card px-3.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {s.title}
            </Only>
          ))}
        </nav>
      </header>

      <AudienceBar className="sticky top-20 z-40 mx-auto -my-10 w-full max-w-5xl xl:hidden" />

      <section id="use" className="mx-auto w-full max-w-5xl scroll-mt-24">
        <CardFeature variant="sage" className="gap-5 p-8">
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">Use it</p>
          <ol className="grid gap-4 md:grid-cols-3">
            {handbook.install.steps.map((step, i) => (
              <li key={step.command} className="flex flex-col gap-2">
                <p className="text-sm font-semibold">
                  <span className="mr-1.5 font-mono text-muted-foreground">{i + 1}.</span>
                  {step.title}
                </p>
                <code className="overflow-x-auto whitespace-nowrap rounded-md border border-border bg-card px-3 py-2 font-mono text-[0.8rem]">
                  {step.command}
                </code>
              </li>
            ))}
          </ol>
        </CardFeature>
      </section>

      {guidesAfter("use")}

      <section id="flows" className="mx-auto flex w-full max-w-5xl scroll-mt-24 flex-col gap-8">
        <SectionHeading eyebrow="Who does what, in order" title="The flows">
          The agent loop, one chart per mode. The flow you selected opens first. The commands that build a ticket or an epic in your own
          session are drawn under Build it yourself.
        </SectionHeading>
        <FlowTabs flows={mainFlows} layout={handbook.flowLayout} initial={handbook.defaultFlow} param="flowchart" />
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <svg width="34" height="10" aria-hidden="true">
              <line x1="0" y1="5" x2="34" y2="5" className="stroke-muted-foreground" strokeWidth={1.5} />
            </svg>
            the main path
          </span>
          <span className="inline-flex items-center gap-2">
            <svg width="34" height="10" aria-hidden="true">
              <line x1="0" y1="5" x2="34" y2="5" className="stroke-muted-foreground" strokeWidth={1.5} strokeDasharray="5 4" />
            </svg>
            feedback, and questions to you
          </span>
          <span className="inline-flex items-center gap-2">
            <svg width="34" height="14" aria-hidden="true">
              <rect x="1" y="1" width="32" height="12" rx="4" className="fill-none stroke-muted-foreground" strokeWidth={1.2} strokeDasharray="5 4" />
            </svg>
            a step you can skip
          </span>
        </div>
      </section>

      {guidesAfter("flows")}

      <section id="stages" className="mx-auto flex w-full max-w-5xl scroll-mt-24 flex-col gap-6">
        <SectionHeading eyebrow="Step by step" title="The stages">
          What happens to an epic, from top to bottom, and who does it. Each stage says what happens in two sentences; the points beside
          it are the cases worth knowing.
        </SectionHeading>
        <ol className="flex flex-col [counter-reset:stage]">
          {handbook.stages.map((stage) => (
            <Only as="li" only={stage.only} key={stage.title} className="group flex flex-col [counter-increment:stage]">
              <div className="grid gap-x-10 gap-y-4 rounded-lg border border-border bg-card p-6 md:grid-cols-2">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span aria-hidden="true" className="font-mono text-xs text-muted-foreground before:content-[counter(stage)]" />
                    <h3 className="font-display text-xl font-bold">{stage.title}</h3>
                    <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">{stage.who}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{stage.body}</p>
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
                    {stage.tags.map((tag, j) => (
                      <Tag key={j} tag={tag} />
                    ))}
                  </div>
                </div>
                {stage.points?.length ? (
                  <ul className="flex flex-col gap-1.5 md:border-l md:border-border md:pl-10">
                    {stage.points.map((point) => {
                      const { text, only } = typeof point === "string" ? { text: point, only: undefined } : point
                      return (
                        <Only as="li" only={only} key={text} className="grid grid-cols-[0.75rem_1fr] text-sm leading-relaxed text-muted-foreground">
                          <span aria-hidden="true">·</span>
                          <span>{text}</span>
                        </Only>
                      )
                    })}
                  </ul>
                ) : null}
              </div>
              <svg width="16" height="36" viewBox="0 0 16 36" aria-hidden="true" className="mx-auto my-1 group-last:hidden">
                <path d="M8 0v30M2 24l6 7 6-7" className="fill-none stroke-muted-foreground" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Only>
          ))}
        </ol>
      </section>

      {guidesAfter("stages")}

      <section id="labels" className="mx-auto flex w-full max-w-5xl scroll-mt-24 flex-col gap-6">
        <SectionHeading eyebrow="Reference" title="Labels">
          A triaged issue carries one <b className="text-foreground">what</b> label (what it is) and one{" "}
          <b className="text-foreground">who</b> label (who acts next). Planning labels mark the issues the planning skills create; loop labels are
          state the agent loop sets while it works. An assignee means claimed: someone, or some agent, is on it now.
        </SectionHeading>
        {handbook.labelNote ? (
          <CardFeature variant="accent-pale" className="gap-4 p-6">
            <p className="font-display text-lg font-bold">{handbook.labelNote.title}</p>
            <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
              <RichText text={handbook.labelNote.body} />
            </p>
            <ul className="flex flex-col gap-2.5">
              {handbook.labelNote.yours.map((item) => (
                <li key={item.label} className="flex flex-col gap-1.5 text-sm sm:flex-row sm:items-baseline sm:gap-3">
                  <span className="shrink-0 sm:w-40">
                    <LabelChip role={item.role}>{item.label}</LabelChip>
                  </span>
                  <span className="leading-relaxed text-muted-foreground">
                    <RichText text={item.when} />
                  </span>
                </li>
              ))}
            </ul>
          </CardFeature>
        ) : null}
        <LabelTable labels={handbook.labels} />
        <div className="flex flex-col gap-4 pt-6">
          <h3 className="display-xs">Label journeys</h3>
          <p className="max-w-2xl text-sm text-muted-foreground">The same labels, in the order an issue meets them. The tags on the arrows name what moves it.</p>
          <div className="flex flex-col gap-3">
            {handbook.journeys.map((j) => (
              <div key={j.title} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
                <h4 className="font-display text-base font-bold">{j.title}</h4>
                <Steps steps={j.steps} />
                {j.alt ? <Steps steps={j.alt} /> : null}
                {j.note ? <p className="text-sm text-muted-foreground">{j.note}</p> : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      {guidesAfter("labels")}

      <section id="modes" className="mx-auto flex w-full max-w-5xl scroll-mt-24 flex-col gap-6">
        <SectionHeading eyebrow="Who decides" title={handbook.modes.title ?? handbook.modes.columns.join(", ")}>
          <RichText text={handbook.modes.settings} />
        </SectionHeading>
        <ModeTable modes={handbook.modes} />
        <div className="grid gap-4 md:grid-cols-2">
          {handbook.modes.notes.map((note) => (
            <CardFeature key={note.title} variant={note.tone === "loop" ? "accent-pale" : "default"} className="gap-2 p-5">
              <p className="font-display text-base font-bold">{note.title}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <RichText text={note.body} />
              </p>
            </CardFeature>
          ))}
        </div>
      </section>

      {guidesAfter("modes")}

      <section id="skills" className="mx-auto flex w-full max-w-5xl scroll-mt-24 flex-col gap-6">
        <SectionHeading eyebrow="Catalog" title="Skills">
          <b className="text-foreground">You type it</b> skills run only when you call them with <Command>/name</Command>.{" "}
          <b className="text-foreground">Claude picks it</b> skills also load on their own when the task fits. Select a skill to see what it
          uses.
        </SectionHeading>
        <SkillsBrowser skills={handbook.skills} groups={handbook.groups} />
      </section>

      {guidesAfter("skills")}

      <section id="branches" className="mx-auto flex w-full max-w-5xl scroll-mt-24 flex-col gap-6">
        <SectionHeading eyebrow="Where things live" title="Branches and files" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/60 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Branch</th>
                  <th className="px-4 py-3 font-medium">Holds</th>
                  <th className="px-4 py-3 font-medium">Merges into</th>
                </tr>
              </thead>
              <tbody>
                {handbook.branches.map((b) => (
                  <tr key={b.branch} className="border-t border-border align-top">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">{b.branch}</td>
                    <td className="px-4 py-3">{b.holds}</td>
                    <td className="px-4 py-3 text-muted-foreground">{b.mergesInto}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/60 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">File</th>
                  <th className="px-4 py-3 font-medium">Says</th>
                </tr>
              </thead>
              <tbody>
                {handbook.settings.map((s) => (
                  <tr key={s.file} className="border-t border-border align-top">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">{s.file}</td>
                    <td className="px-4 py-3">{s.says}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          All of these are written by <Command>/setup-imick-skills</Command>, run once per project, and stay editable by hand.
        </p>
      </section>

      {guidesAfter("branches")}
      {guidesAfter("end")}

      <p className="mx-auto w-full max-w-5xl border-t border-border pt-6 text-xs text-muted-foreground">
        This page is drawn from{" "}
        <a href={HANDBOOK_SOURCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
          docs/handbook.json
        </a>{" "}
        in {handbook.repo}, regenerated with the skills and refreshed here daily.
      </p>
      </div>
    </div>
    </AudienceProvider>
  )
}
