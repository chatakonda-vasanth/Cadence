import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Info, Loader2, Search, Sparkles, TriangleAlert, X } from 'lucide-react'
import {
  Avatar,
  AvatarGroup,
  Badge,
  Banner,
  Button,
  Card,
  CardHeader,
  Checkbox,
  ConfidenceBadge,
  DemoTag,
  EmptyState,
  Field,
  IconButton,
  Input,
  LinkButton,
  Modal,
  PageHeader,
  PriorityBadge,
  Progress,
  Select,
  Skeleton,
  StatusBadge,
  Table,
  Tabs,
  Td,
  Textarea,
  Th,
  Tooltip,
} from '../components/ui'
import { LogoMark } from '../components/AppShell'
import { useApp } from '../lib/store'

const colorGroups = [
  {
    name: 'Primary',
    description: 'Actions, links, active navigation and data emphasis.',
    swatches: [
      ['primary-50', '#EEF4FF', 'text-ink'],
      ['primary-100', '#DBE7FE', 'text-ink'],
      ['primary-500', '#3B76F6', 'text-white'],
      ['primary-600', '#2559E6', 'text-white'],
      ['primary-700', '#1E46C4', 'text-white'],
      ['primary-900', '#1E377D', 'text-white'],
    ],
  },
  {
    name: 'Navy & ink',
    description: 'Surfaces, sidebar, headings and dark marketing sections.',
    swatches: [
      ['navy-950', '#070D18', 'text-white'],
      ['navy-900', '#0B1424', 'text-white'],
      ['navy-800', '#122138', 'text-white'],
      ['ink', '#0F1B2D', 'text-white'],
      ['ink-muted', '#4A5A72', 'text-white'],
      ['ink-faint', '#8C9AAF', 'text-white'],
    ],
  },
  {
    name: 'Semantic',
    description: 'Status is never communicated by color alone — every badge also has a label or icon.',
    swatches: [
      ['success-600', '#059669', 'text-white'],
      ['warning-600', '#D97706', 'text-white'],
      ['danger-600', '#DC2626', 'text-white'],
      ['violet-600', '#7C3AED', 'text-white'],
      ['cyan-600', '#0891B2', 'text-white'],
      ['line', '#E3E9F2', 'text-ink'],
    ],
  },
]

const typeScale = [
  ['Display / 52px', 'text-[52px] font-display font-extrabold tracking-[-0.03em]', 'Turn meetings into execution'],
  ['Page heading / 28px', 'text-[28px] font-display font-bold tracking-tight', 'Decisions & action items'],
  ['Section heading / 18px', 'text-[18px] font-display font-semibold', 'Pending approvals'],
  ['Card heading / 15px', 'text-[15px] font-semibold', 'Review & approve'],
  ['Body / 14px', 'text-[14px] leading-relaxed text-ink-muted', 'Every decision links to a timestamped quotation.'],
  ['Caption / 12px', 'text-[12px] text-ink-soft', 'Extracted from V2 Launch Readiness — Weekly Sync'],
  ['Metadata / 11px', 'text-[11px] font-semibold uppercase tracking-wide text-ink-faint', 'DEMONSTRATION DATA'],
]

const spacing = [4, 8, 12, 16, 20, 24, 32, 48]

export default function DesignSystem() {
  const [tab, setTab] = useState('foundations')
  const [modalOpen, setModalOpen] = useState(false)
  const [checked, setChecked] = useState(true)
  const [email, setEmail] = useState('not-an-email')
  const { toast } = useApp()

  return (
    <div className="min-h-screen bg-surface-sunken">
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
          <Link to="/app/dashboard" className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-soft hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Workspace
          </Link>
          <span className="text-ink-faint" aria-hidden="true">/</span>
          <span className="flex items-center gap-2">
            <LogoMark className="h-5 w-5" />
            <span className="font-display text-[13px] font-bold">Cadence design system</span>
          </span>
          <DemoTag label="v1.0 · concept" />
          <Link to="/" className="ml-auto text-[11.5px] font-medium text-ink-muted hover:text-ink">Landing page</Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <PageHeader
          eyebrow={<><Badge tone="primary">Design tokens</Badge><Badge tone="neutral">WCAG 2.2 AA target</Badge></>}
          title="Brand & component library"
          description="The single source of truth for Cadence. Tokens, typography, spacing and component states used across every screen in this prototype."
        />

        <Tabs
          active={tab}
          onChange={setTab}
          items={[
            { id: 'foundations', label: 'Foundations' },
            { id: 'components', label: 'Components' },
            { id: 'patterns', label: 'Patterns & accessibility' },
          ]}
        />

        {tab === 'foundations' && (
          <div className="space-y-6">
            <Card>
              <CardHeader title="Brand" description="Cadence — meeting-to-execution agent. Restrained, evidence-led, enterprise." />
              <div className="grid gap-4 px-5 py-4 sm:grid-cols-[1fr_1fr]">
                <div className="rounded-lg bg-navy-950 p-5 text-white">
                  <div className="flex items-center gap-2">
                    <LogoMark />
                    <span className="font-display text-[17px] font-extrabold tracking-tight">Cadence</span>
                  </div>
                  <p className="mt-3 text-[12px] leading-relaxed text-white/55">
                    Don't just summarize meetings. Turn every decision into execution.
                  </p>
                </div>
                <div className="space-y-2">
                  {[
                    ['Voice', 'Direct, specific, never overclaiming. State confidence and gaps explicitly.'],
                    ['Logo', 'Signal mark: a rising execution path with a decision node.'],
                    ['Imagery', 'No cartoon robots, no neon gradients, no fake certification badges.'],
                    ['Motion', 'Functional only. Reduce-motion is respected globally.'],
                  ].map(([title, body]) => (
                    <div key={title} className="rounded-md border border-line bg-surface-sunken/60 px-3 py-2">
                      <p className="text-[11.5px] font-semibold text-ink">{title}</p>
                      <p className="text-[11px] leading-relaxed text-ink-soft">{body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {colorGroups.map((group) => (
              <Card key={group.name}>
                <CardHeader title={group.name} description={group.description} />
                <div className="grid grid-cols-2 gap-2 px-5 py-4 sm:grid-cols-3 lg:grid-cols-6">
                  {group.swatches.map(([name, hex, text]) => (
                    <div key={name}>
                      <div className={`flex h-16 items-end rounded-md border border-black/5 p-2 ${text}`} style={{ backgroundColor: hex }}>
                        <span className="font-mono text-[9.5px] opacity-80">{hex}</span>
                      </div>
                      <p className="mt-1 font-mono text-[10px] text-ink-soft">{name}</p>
                    </div>
                  ))}
                </div>
              </Card>
            ))}

            <Card>
              <CardHeader title="Typography" description="Manrope for display and headings, Inter for UI and body, JetBrains Mono for timestamps and identifiers." />
              <div className="divide-y divide-line px-5">
                {typeScale.map(([label, className, sample]) => (
                  <div key={label} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                    <p className="shrink-0 font-mono text-[10.5px] text-ink-faint">{label}</p>
                    <p className={`${className} truncate sm:text-right`}>{sample}</p>
                  </div>
                ))}
              </div>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader title="Spacing" description="4px base unit. 8px is the default component gap." />
                <div className="space-y-2 px-5 py-4">
                  {spacing.map((s) => (
                    <div key={s} className="flex items-center gap-3">
                      <span className="w-10 font-mono text-[10.5px] text-ink-faint">{s}px</span>
                      <div className="h-2 rounded-xs bg-primary-500/80" style={{ width: s * 2 }} />
                      <span className="text-[10.5px] text-ink-soft">{s <= 8 ? 'inline gap' : s <= 16 ? 'component padding' : s <= 24 ? 'card padding' : 'section rhythm'}</span>
                    </div>
                  ))}
                </div>
              </Card>
              <Card>
                <CardHeader title="Radius, border & shadow" description="Modest radii keep the product feeling precise rather than playful." />
                <div className="grid grid-cols-2 gap-2 px-5 py-4">
                  {[
                    ['rounded-xs', '4px · badges, chips'],
                    ['rounded-sm', '6px · small controls'],
                    ['rounded-md', '8px · buttons, inputs'],
                    ['rounded-lg', '10px · cards, panels'],
                    ['rounded-xl', '14px · modals, hero'],
                  ].map(([cls, label]) => (
                    <div key={cls} className={`border border-line bg-white p-3 shadow-sm ${cls}`}>
                      <p className="font-mono text-[10px] text-ink-soft">{label}</p>
                    </div>
                  ))}
                  <div className="rounded-md border border-line bg-white p-3 shadow-card">
                    <p className="font-mono text-[10px] text-ink-soft">shadow-card</p>
                  </div>
                  <div className="rounded-md border border-line bg-white p-3 shadow-raised">
                    <p className="font-mono text-[10px] text-ink-soft">shadow-raised</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {tab === 'components' && (
          <div className="space-y-5">
            <Card>
              <CardHeader title="Buttons" description="One primary action per view. Loading, disabled and destructive states are explicit." />
              <div className="space-y-4 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Button onClick={() => toast({ tone: 'info', title: 'Primary button', description: 'Preview only — no record changed.' })}>Primary</Button>
                  <Button variant="secondary" onClick={() => toast({ tone: 'info', title: 'Secondary button' })}>Secondary</Button>
                  <Button variant="subtle" onClick={() => toast({ tone: 'info', title: 'Subtle button' })}>Subtle</Button>
                  <Button variant="ghost" onClick={() => toast({ tone: 'info', title: 'Ghost button' })}>Ghost</Button>
                  <Button variant="danger" onClick={() => toast({ tone: 'warning', title: 'Danger button', description: 'Destructive styling requires a confirmation step.' })}>Danger</Button>
                  <Button variant="success" icon={<Check className="h-3.5 w-3.5" />} onClick={() => toast({ tone: 'success', title: 'Success button' })}>Success</Button>
                  <Button loading>Loading</Button>
                  <Button disabled>Disabled</Button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" onClick={() => toast({ tone: 'info', title: 'Small button' })}>Small</Button>
                  <Button size="md" onClick={() => toast({ tone: 'info', title: 'Medium button' })}>Medium</Button>
                  <Button size="lg" onClick={() => toast({ tone: 'info', title: 'Large button' })}>Large</Button>
                  <IconButton label="Search example"><Search className="h-4 w-4" /></IconButton>
                  <IconButton label="Close example" variant="secondary"><X className="h-4 w-4" /></IconButton>
                </div>
                <div className="rounded-md border border-line bg-surface-sunken/60 px-3 py-2 text-[11px] text-ink-soft">
                  Dark surface variant:
                  <span className="ml-2 inline-flex gap-2">
                    <Button size="sm" variant="dark" onClick={() => toast({ tone: 'info', title: 'Dark button' })}>Dark</Button>
                    <LinkButton to="/app/dashboard" size="sm" variant="dark">Link button</LinkButton>
                  </span>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Status & metadata" description="Status uses label + dot or icon. Color is never the only signal." />
              <div className="flex flex-wrap items-center gap-2 px-5 py-4">
                <StatusBadge status="Backlog" />
                <StatusBadge status="To Do" />
                <StatusBadge status="In Progress" />
                <StatusBadge status="In Review" />
                <StatusBadge status="Completed" />
                <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
                <PriorityBadge priority="Urgent" />
                <PriorityBadge priority="High" />
                <PriorityBadge priority="Medium" />
                <PriorityBadge priority="Low" />
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
                <ConfidenceBadge confidence="High" />
                <ConfidenceBadge confidence="Medium" />
                <ConfidenceBadge confidence="Low" />
                <Badge tone="violet" icon={<Sparkles className="h-3 w-3" />}>AI generated</Badge>
                <Badge tone="success" dot="bg-success-500">Approved</Badge>
                <Badge tone="warning">Needs review</Badge>
                <Badge tone="danger">Overdue</Badge>
                <Badge tone="neutral">Draft</Badge>
                <DemoTag />
              </div>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader title="Form fields" description="Labels, hints and errors are programmatically associated." />
                <div className="space-y-3 px-5 py-4">
                  <Field label="Task title" htmlFor="ds-title" required hint="Describe the outcome, not the activity.">
                    <Input id="ds-title" placeholder="Confirm revised launch date with GTM" />
                  </Field>
                  <Field label="Email" htmlFor="ds-email" error="Enter a valid work email address.">
                    <Input id="ds-email" value={email} onChange={(e) => setEmail(e.target.value)} invalid />
                  </Field>
                  <Field label="Owner" htmlFor="ds-owner">
                    <Select id="ds-owner" defaultValue="u_avery">
                      <option value="u_avery">Avery Chen — Product Operations</option>
                      <option value="u_marcus">Marcus Alvi — Product</option>
                    </Select>
                  </Field>
                  <Field label="Notes" htmlFor="ds-notes">
                    <Textarea id="ds-notes" placeholder="Optional context for reviewers" />
                  </Field>
                  <Checkbox checked={checked} onChange={setChecked} label="Human approval required" description="Cannot be disabled for external writes." />
                </div>
              </Card>

              <Card>
                <CardHeader title="Feedback & states" description="Every asynchronous action has loading, success, empty and error treatments." />
                <div className="space-y-3 px-5 py-4">
                  <Banner tone="info" title="Information">Neutral guidance that does not require action.</Banner>
                  <Banner tone="success" title="Approved by Avery Chen">Recorded in audit history at 4:12 PM.</Banner>
                  <Banner tone="warning" title="Deadline missing">A human must supply the date.</Banner>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => toast({ tone: 'success', title: 'Toast message', description: 'Short, dismissible, announced to screen readers.' })}>Show toast</Button>
                    <Button size="sm" variant="secondary" onClick={() => setModalOpen(true)}>Open dialog</Button>
                    <Tooltip label="Tooltips provide short, non-essential context."><Button size="sm" variant="ghost">Hover tooltip</Button></Tooltip>
                  </div>
                  <div className="space-y-2">
                    <Progress value={68} label="Processing progress" />
                    <div className="flex items-center gap-2 text-[11px] text-ink-soft"><Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" /> Loading state</div>
                  </div>
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                </div>
              </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader title="People & tables" description="Avatars, groups and row density." />
                <div className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <Avatar initials="AC" tone="bg-primary-600 text-white" name="Avery Chen" />
                  <Avatar initials="MA" tone="bg-violet-500 text-white" name="Marcus Alvi" />
                  <Avatar initials="DW" tone="bg-navy-700 text-white" name="Dana Whitfield" />
                  <AvatarGroup
                    people={[
                      { initials: 'AC', name: 'Avery Chen', tone: 'bg-primary-600 text-white' },
                      { initials: 'MA', name: 'Marcus Alvi', tone: 'bg-violet-500 text-white' },
                      { initials: 'DW', name: 'Dana Whitfield', tone: 'bg-navy-700 text-white' },
                      { initials: 'SK', name: 'Sana Kapoor', tone: 'bg-cyan-500 text-navy-900' },
                      { initials: 'RM', name: 'Ravi Menon', tone: 'bg-emerald-500 text-white' },
                    ]}
                  />
                </div>
                <Table label="Example data table">
                  <thead>
                    <tr><Th>Task</Th><Th>Owner</Th><Th>Status</Th></tr>
                  </thead>
                  <tbody>
                    <tr><Td className="font-medium text-ink">Migrate billing schema</Td><Td>Dana Whitfield</Td><Td><StatusBadge status="In Progress" /></Td></tr>
                    <tr><Td className="font-medium text-ink">Define QA regression window</Td><Td>Sana Kapoor</Td><Td><Badge tone="warning">No deadline</Badge></Td></tr>
                  </tbody>
                </Table>
              </Card>

              <Card>
                <CardHeader title="Empty state" description="Empty states explain what will appear, not just that something is missing." />
                <EmptyState
                  icon={<TriangleAlert className="h-4 w-4" />}
                  title="No conflicts detected"
                  description="Memory comparison found no contradictions in this workspace."
                  action={<LinkButton to="/app/conflicts" size="sm" variant="secondary">Review memory</LinkButton>}
                  compact
                />
              </Card>
            </div>
          </div>
        )}

        {tab === 'patterns' && (
          <div className="space-y-5">
            <Card>
              <CardHeader title="Interaction rules" description="Every visible control in the prototype does something or is visibly disabled." />
              <div className="grid gap-3 px-5 py-4 sm:grid-cols-2">
                {[
                  ['Approve', 'Requires evidence review; blocked when a required field is missing.'],
                  ['Reject', 'Requires a written reason and never deletes the source record.'],
                  ['Resolve conflict', 'Three explicit outcomes, each with a rationale field.'],
                  ['Disconnect integration', 'Confirmation dialog and audit entry.'],
                  ['Delete data', 'Typed confirmation plus Administrator gate.'],
                  ['Send externally', 'Never triggered by approval alone.'],
                ].map(([title, body]) => (
                  <div key={title} className="rounded-md border border-line bg-surface-sunken/50 p-3">
                    <p className="text-[11.5px] font-semibold text-ink">{title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">{body}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="Accessibility commitments" description="Target WCAG 2.2 AA across the product surface." />
              <ul className="grid gap-2 px-5 py-4 sm:grid-cols-2">
                {[
                  'Visible 2px focus ring on every interactive element, including dark surfaces.',
                  'Skip-to-content link on the marketing page and application shell.',
                  'Dialogs trap focus, close on Escape and restore background scroll.',
                  'Tabs use arrow-key navigation with roving tabindex.',
                  'Charts expose a hidden data table and descriptive labels.',
                  'Status always includes text or an icon, never colour alone.',
                  'Form errors are announced and linked with aria-describedby.',
                  'prefers-reduced-motion disables all non-essential animation.',
                ].map((t) => (
                  <li key={t} className="flex gap-2 text-[11.5px] leading-relaxed text-ink-muted">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-600" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader title="Responsive rules" description="Same identity across breakpoints." />
                <ul className="space-y-2 px-5 py-4 text-[11.5px] leading-relaxed text-ink-muted">
                  <li><span className="font-semibold text-ink">Desktop 1440px:</span> 248px sidebar, 2–3 column dashboards, full tables.</li>
                  <li><span className="font-semibold text-ink">Tablet 768px:</span> drawer navigation, 2-column cards, horizontally scrollable tables.</li>
                  <li><span className="font-semibold text-ink">Mobile 390px:</span> stacked cards, condensed top bar, touch targets ≥ 32px.</li>
                </ul>
              </Card>
              <Card>
                <CardHeader title="Trust patterns" description="Designed so the product cannot overclaim." />
                <ul className="space-y-2 px-5 py-4 text-[11.5px] leading-relaxed text-ink-muted">
                  <li>Demonstration data is labelled at page level and in the shell.</li>
                  <li>AI-generated content carries a badge and an explanation.</li>
                  <li>Integrations are labeled illustrative — no fake green “connected” state without context.</li>
                  <li>Security copy never claims certification or production readiness.</li>
                </ul>
              </Card>
            </div>

            <Banner tone="info" title="Prototype scope">
              This design system documents the UI layer. Authentication, authorization, encryption, tenant isolation, retention
              enforcement and audit immutability require separate backend implementation and testing.
            </Banner>
          </div>
        )}
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Example dialog"
        description="Focus is trapped while open. Escape closes it and focus returns to the trigger."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={() => setModalOpen(false)} icon={<Check className="h-3.5 w-3.5" />}>Confirm</Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-[12.5px] leading-relaxed text-ink-muted">
            Dialogs are reserved for decisions that change records or permissions. Informational content stays inline.
          </p>
          <Banner tone="warning" title="Destructive actions">
            Destructive confirmation uses the danger tone, a clear consequence statement and a required reason where relevant.
          </Banner>
          <div className="flex items-center gap-2 text-[11px] text-ink-soft">
            <Info className="h-3.5 w-3.5" aria-hidden="true" /> Demo control only — no record changes.
          </div>
        </div>
      </Modal>
    </div>
  )
}
