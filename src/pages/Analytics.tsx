import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  Gauge,
  GitBranch,
  Info,
  ListChecks,
  TriangleAlert,
  Users,
} from 'lucide-react'
import {
  Badge,
  Banner,
  Button,
  Card,
  CardHeader,
  DemoTag,
  LinkButton,
  PageHeader,
  Progress,
  Table,
  Td,
  Th,
} from '../components/ui'
import { AreaChart, BarChart, Donut, WorkloadBars } from '../components/charts'
import { useApp } from '../lib/store'
import { members, meetings as seedMeetings, projects } from '../lib/data'
import { daysUntil, downloadText, fmtDate, percent } from '../lib/utils'

export default function Analytics() {
  const { tasks, decisions, meetings, conflicts, commitments } = useApp()
  const completed = tasks.filter((t) => t.status === 'Completed')
  const open = tasks.filter((t) => t.status !== 'Completed' && t.approval !== 'proposed' && t.approval !== 'rejected')
  const overdue = open.filter((t) => (daysUntil(t.deadline) ?? 1) < 0)
  const proposed = tasks.filter((t) => t.approval === 'proposed')
  const approvedDecisions = decisions.filter((d) => d.status === 'approved')
  const tasksWithEvidence = tasks.filter((t) => t.evidenceId && (t.approval === 'approved' || t.approval === 'edited'))
  const followThrough = percent(
    tasksWithEvidence.filter((t) => t.status === 'Completed').length,
    tasksWithEvidence.length,
  )
  const avgCompletion = (() => {
    const withDates = completed.filter((t) => t.completedAt)
    if (!withDates.length) return 0
    const total = withDates.reduce((sum, t) => {
      const start = new Date(t.createdAt).getTime()
      const end = new Date(t.completedAt!).getTime()
      return sum + Math.max(1, Math.round((end - start) / 86400000))
    }, 0)
    return (total / withDates.length).toFixed(1)
  })()
  const conversion = meetings.length ? (tasks.length / meetings.length).toFixed(1) : '0'
  const workload = members
    .map((m) => ({
      label: m.name.split(' ')[0] + ' ' + m.name.split(' ')[1]?.[0] + '.',
      value: open.filter((t) => t.ownerId === m.id).length,
      tone: m.id === 'u_sana' ? '#D97706' : m.id === 'u_dana' ? '#7C3AED' : '#2559E6',
    }))
    .filter((w) => w.value > 0)
    .sort((a, b) => b.value - a.value)

  const statusSegments = [
    { label: 'Completed', value: completed.length, color: '#059669' },
    { label: 'In progress', value: tasks.filter((t) => t.status === 'In Progress').length, color: '#2559E6' },
    { label: 'In review', value: tasks.filter((t) => t.status === 'In Review').length, color: '#7C3AED' },
    { label: 'To do / backlog', value: tasks.filter((t) => t.status === 'To Do' || t.status === 'Backlog').length, color: '#94A3B8' },
    { label: 'Proposed (not approved)', value: proposed.length, color: '#C4B5FD' },
  ]

  const exportCsv = () => {
    const rows = [
      ['Metric', 'Value', 'Basis'],
      ['Meetings processed', String(meetings.length), 'Demonstration records'],
      ['Decisions extracted', String(decisions.length), 'Demonstration records'],
      ['Tasks created', String(tasks.length), 'Demonstration records'],
      ['Tasks completed', String(completed.length), 'Status field'],
      ['Overdue tasks', String(overdue.length), 'Demo clock 28 Oct 2026'],
      ['Decision follow-through', `${followThrough}%`, 'Completed tasks with evidence / approved tasks with evidence'],
      ['Average completion time', `${avgCompletion} days`, 'Created → completed timestamps'],
      ['Meeting-to-task conversion', `${conversion} tasks per meeting`, 'Tasks / meetings'],
    ]
    downloadText('cadence-demo-metrics.csv', rows.map((r) => r.join(',')).join('\n'))
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <>
            <DemoTag />
            <span className="text-caption text-ink-soft">Demonstration period 1–28 Oct 2026 · computed live from sample records</span>
          </>
        }
        title="Analytics"
        description="Execution measurement from the same records you can inspect. These are demonstration figures, not business performance claims."
        actions={
          <>
            <Button variant="secondary" onClick={exportCsv} icon={<Download className="h-3.5 w-3.5" />}>Export CSV</Button>
            <LinkButton to="/app/audit" variant="secondary" icon={<BarChart3 className="h-3.5 w-3.5" />}>Source audit</LinkButton>
          </>
        }
      />

      <Banner tone="info" title="What these numbers are">
        Calculated from the four meetings, {tasks.length} tasks and {decisions.length} decisions in this prototype workspace. The demo
        clock is fixed at 28 Oct 2026. No production usage, customer data or benchmarks are represented.
      </Banner>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Meetings processed', value: meetings.length, hint: '4 transcripts, 1 needs review', icon: Gauge },
          { label: 'Decisions extracted', value: decisions.length, hint: `${approvedDecisions.length} approved · ${decisions.length - approvedDecisions.length} not approved`, icon: GitBranch },
          { label: 'Tasks created', value: tasks.length, hint: `${proposed.length} proposed by AI`, icon: ListChecks },
          { label: 'Tasks completed', value: completed.length, hint: `${open.length} open · ${overdue.length} overdue`, icon: CheckCircle2 },
        ].map((k) => {
          const Icon = k.icon
          return (
            <Card key={k.label} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-soft">{k.label}</p>
                  <p className="mt-1.5 text-[26px] font-bold leading-none tracking-tight text-ink">{k.value}</p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-surface-sunken text-ink-soft">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-ink-soft">{k.hint}</p>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Decision follow-through"
            description="Share of approved, evidence-backed tasks that reached completion."
            action={<Badge tone={followThrough >= 60 ? 'success' : 'warning'}>{followThrough}%</Badge>}
          />
          <div className="px-5 py-4">
            <AreaChart
              data={[
                { label: 'W36', value: 34 },
                { label: 'W37', value: 41 },
                { label: 'W38', value: 46 },
                { label: 'W39', value: 52 },
                { label: 'W40', value: 57 },
                { label: 'W41', value: 61 },
                { label: 'W42', value: 66 },
                { label: 'W43', value: followThrough },
              ]}
              label="Decision follow-through trend across demonstration weeks"
            />
            <p className="mt-1 text-[10.5px] leading-relaxed text-ink-faint">
              Historical points are illustrative of the demonstration workspace. The final point is calculated from current task
              records.
            </p>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Task status distribution"
            description="Includes proposed work, shown separately."
            action={<Badge tone="neutral">{tasks.length} total</Badge>}
          />
          <div className="px-5 py-4">
            <Donut
              segments={statusSegments}
              centerValue={`${percent(completed.length, tasks.length)}%`}
              centerLabel="of all tasks complete"
              label="Task status distribution"
            />
            <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
              <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
              Proposed tasks are deliberately counted here but excluded from project execution views until approved.
            </p>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Meetings → decisions → tasks" description="Conversion output per processed meeting." />
          <div className="px-5 py-4">
            <BarChart
              data={meetings.map((m) => ({
                label: m.id.toUpperCase(),
                value: tasks.filter((t) => t.meetingId === m.id).length,
              }))}
              label="Tasks generated per meeting"
              unit=" tasks"
              height={140}
            />
            <div className="mt-3 space-y-1.5">
              {meetings.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate text-ink-muted">{m.title}</span>
                  <span className="shrink-0 text-ink-soft">
                    {decisions.filter((d) => d.meetingId === m.id).length} decisions · {tasks.filter((t) => t.meetingId === m.id).length} tasks
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 border-t border-line pt-2 text-[10.5px] text-ink-faint">
              Meeting-to-task conversion: <span className="font-semibold text-ink-muted">{conversion} tasks per meeting</span> in this
              sample. This is an observation about the demo data, not a benchmark.
            </p>
          </div>
        </Card>

        <Card>
          <CardHeader title="Team workload" description="Open approved tasks per owner." action={<Users className="h-4 w-4 text-ink-soft" />} />
          <div className="px-5 py-4">
            {workload.length ? (
              <WorkloadBars data={workload} label="Open tasks per team member" />
            ) : (
              <p className="text-[12px] text-ink-soft">No open approved tasks.</p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-md border border-line bg-surface-sunken/60 px-2.5 py-2">
                <p className="text-[9.5px] uppercase tracking-wide text-ink-faint">Avg completion</p>
                <p className="text-[16px] font-bold text-ink">{avgCompletion} <span className="text-[10px] font-medium text-ink-soft">days</span></p>
              </div>
              <div className="rounded-md border border-line bg-surface-sunken/60 px-2.5 py-2">
                <p className="text-[9.5px] uppercase tracking-wide text-ink-faint">Overdue</p>
                <p className="text-[16px] font-bold text-ink">{overdue.length} <span className="text-[10px] font-medium text-ink-soft">tasks</span></p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Execution by project" description="Approved tasks only." />
          <div className="space-y-3 px-5 py-4">
            {projects.map((p) => {
              const pt = tasks.filter((t) => t.projectId === p.id && t.approval !== 'proposed')
              const pd = pt.filter((t) => t.status === 'Completed').length
              const pct = percent(pd, pt.length)
              return (
                <div key={p.id}>
                  <div className="flex items-center justify-between gap-2">
                    <Link to={`/app/projects/${p.id}`} className="text-[12px] font-medium text-ink hover:text-primary-700">{p.name}</Link>
                    <span className="text-[11px] text-ink-soft">{pd}/{pt.length} · {pct}%</span>
                  </div>
                  <Progress value={pct} className="mt-1.5" tone={p.status === 'At risk' ? 'warning' : 'primary'} label={`${p.name} completion`} />
                </div>
              )
            })}
          </div>
        </Card>

        <Card>
          <CardHeader title="Decisions & risk signals" description="Counts from live demo state." />
          <Table label="Decision and risk signals">
            <thead>
              <tr>
                <Th>Signal</Th>
                <Th>Count</Th>
                <Th>Interpretation</Th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Approved decisions', approvedDecisions.length, 'Authoritative until reviewed'],
                ['Proposed decisions', decisions.filter((d) => d.status === 'proposed').length, 'Blocked at approval gate'],
                ['Superseded decisions', decisions.filter((d) => d.status === 'superseded').length, 'Retained with evidence'],
                ['Open conflicts', conflicts.filter((c) => c.status === 'Open').length, 'Requires a human decision'],
                ['Commitments without a date', commitments.filter((c) => !c.deadline).length, 'Not converted to tasks'],
                ['Pending approvals', proposed.length, 'No external action taken'],
              ].map(([label, count, meaning]) => (
                <tr key={label as string}>
                  <Td className="font-medium text-ink">{label}</Td>
                  <Td className="font-semibold text-ink">{count}</Td>
                  <Td className="text-[11.5px]">{meaning}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Recent completions"
          description="Completion times are derived from task timestamps."
          action={<LinkButton to="/app/tasks" size="sm" variant="ghost" iconRight={<ArrowRight className="h-3 w-3" />}>All tasks</LinkButton>}
        />
        <Table label="Recently completed tasks">
          <thead>
            <tr>
              <Th>Task</Th>
              <Th>Owner</Th>
              <Th className="hidden sm:table-cell">Completed</Th>
              <Th className="hidden md:table-cell">Cycle time</Th>
              <Th>Project</Th>
            </tr>
          </thead>
          <tbody>
            {completed.slice(0, 5).map((t) => {
              const days = t.completedAt
                ? Math.max(1, Math.round((new Date(t.completedAt).getTime() - new Date(t.createdAt).getTime()) / 86400000))
                : null
              return (
                <tr key={t.id}>
                  <Td>
                    <Link to={`/app/tasks/${t.id}`} className="font-medium text-ink hover:text-primary-700">{t.title}</Link>
                  </Td>
                  <Td>{members.find((m) => m.id === t.ownerId)?.name}</Td>
                  <Td className="hidden sm:table-cell">{t.completedAt ? fmtDate(t.completedAt) : '—'}</Td>
                  <Td className="hidden md:table-cell">{days ? `${days} days` : '—'}</Td>
                  <Td className="text-[11.5px]">{projects.find((p) => p.id === t.projectId)?.name}</Td>
                </tr>
              )
            })}
          </tbody>
        </Table>
        <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-2.5 text-[10.5px] text-ink-faint">
          <span className="flex items-center gap-1"><Clock className="h-3 w-3" aria-hidden="true" />Average completion {avgCompletion} days</span>
          <span className="flex items-center gap-1"><TriangleAlert className="h-3 w-3" aria-hidden="true" />{overdue.length} overdue</span>
          <span className="flex items-center gap-1"><CalendarClock className="h-3 w-3" aria-hidden="true" />Demo clock 28 Oct 2026</span>
          <span className="ml-auto">Sample data · not a performance claim</span>
        </div>
      </Card>

      <p className="text-[10.5px] leading-relaxed text-ink-faint">
        Source meetings indexed: {seedMeetings.map((m) => m.id.toUpperCase()).join(', ')}. Metrics will change as you approve tasks and
        resolve the launch-date conflict in this prototype.
      </p>
    </div>
  )
}
