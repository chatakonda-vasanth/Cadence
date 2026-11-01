import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  FilePlus2,
  GitBranch,
  ListChecks,
  Sparkles,
  TriangleAlert,
  Users,
  Zap,
} from 'lucide-react'
import { useApp } from '../lib/store'
import { currentUser, DEMO_DATE_LABEL, memberById, meetingById, projectById, projects } from '../lib/data'
import {
  cn,
  daysUntil,
  deadlineLabel,
  fmtDate,
  fmtShort,
  priorityStyles,
  relativeTime,
  statusStyles,
} from '../lib/utils'
import {
  Avatar,
  Badge,
  Banner,
  Button,
  Card,
  CardHeader,
  ConfidenceBadge,
  DemoTag,
  EmptyState,
  LinkButton,
  PageHeader,
  Progress,
  StatusBadge,
  Td,
  Th,
  Table,
} from '../components/ui'
import { Sparkline } from '../components/charts'

export default function Dashboard() {
  const { meetings, tasks, decisions, conflicts, notifications, audit } = useApp()

  const completed = tasks.filter((t) => t.status === 'Completed')
  const approvedWork = tasks.filter((t) => t.approval === 'approved' || t.approval === 'edited')
  const openTasks = approvedWork.filter((t) => t.status !== 'Completed')
  const overdue = openTasks.filter((t) => (daysUntil(t.deadline) ?? 0) < 0)
  const proposed = tasks.filter((t) => t.approval === 'proposed')
  const upcoming = [...openTasks]
    .filter((t) => t.deadline && (daysUntil(t.deadline) ?? 0) >= 0)
    .sort((a, b) => (daysUntil(a.deadline) ?? 0) - (daysUntil(b.deadline) ?? 0))
    .slice(0, 4)
  const openConflict = conflicts.find((c) => c.status === 'Open')
  const kpis = [
    {
      label: 'Meetings processed',
      value: meetings.filter((m) => m.status !== 'Processing').length,
      hint: '4 transcripts in memory',
      icon: FilePlus2,
      series: [6, 9, 8, 12, 11, 14, 13, 18],
      tone: 'primary' as const,
    },
    {
      label: 'Decisions extracted',
      value: decisions.length,
      hint: `${decisions.filter((d) => d.status === 'approved').length} approved · ${decisions.filter((d) => d.status === 'proposed').length} proposed`,
      icon: GitBranch,
      series: [18, 22, 26, 25, 31, 34, 38, 42],
      tone: 'violet' as const,
    },
    {
      label: 'Tasks created',
      value: tasks.length,
      hint: `${proposed.length} awaiting human approval`,
      icon: ListChecks,
      series: [42, 58, 64, 79, 88, 96, 112, 126],
      tone: 'cyan' as const,
    },
    {
      label: 'Tasks completed',
      value: completed.length,
      hint: `${openTasks.length} open · ${overdue.length} overdue`,
      icon: CheckCircle2,
      series: [18, 29, 34, 44, 55, 62, 74, 87],
      tone: 'success' as const,
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <>
            <DemoTag />
            <span className="text-caption text-ink-soft">{DEMO_DATE_LABEL}</span>
          </>
        }
        title={`Good afternoon, ${currentUser.name.split(' ')[0]}`}
        description={`${meetings.length} meetings processed. ${conflicts.filter((c) => c.status === 'Open').length} decision conflict${conflicts.filter((c) => c.status === 'Open').length === 1 ? '' : 's'} and ${proposed.length} proposed task${proposed.length === 1 ? '' : 's'} need your review before anything is published.`}
        actions={
          <>
            <LinkButton to="/app/review" variant="secondary" icon={<GitBranch className="h-3.5 w-3.5" />}>
              Review approvals
              <span className="ml-1 rounded-xs bg-primary-50 px-1.5 py-0.5 text-[10px] font-bold text-primary-700">
                {proposed.length}
              </span>
            </LinkButton>
            <LinkButton to="/app/upload" icon={<FilePlus2 className="h-3.5 w-3.5" />}>
              Upload meeting
            </LinkButton>
          </>
        }
      />

      {openConflict && (
        <div className="rounded-lg border border-warning-200 bg-warning-50/70 p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-2.5">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning-700" aria-hidden="true" />
              <div>
                <p className="text-[13px] font-semibold text-warning-900">
                  Launch date conflict needs a human decision
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-warning-900/75">
                  Approved <span className="font-semibold">30 Oct 2026</span> · Proposed{' '}
                  <span className="font-semibold">15 Nov 2026</span> from “V2 Launch Readiness — Weekly Sync”. The approved date
                  remains authoritative until you resolve it.
                </p>
              </div>
            </div>
            <LinkButton to="/app/conflicts" size="md" variant="secondary" className="shrink-0 border-warning-200">
              Review conflict
            </LinkButton>
          </div>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon
          return (
            <Card key={k.label} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">{k.label}</p>
                  <p className="mt-1.5 text-[26px] font-bold leading-none tracking-tight text-ink">{k.value}</p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-surface-sunken text-ink-soft">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1.5 text-[11.5px] text-ink-soft">{k.hint}</p>
              <div className="mt-3 border-t border-line pt-2">
                <Sparkline
                  values={k.series}
                  color={k.tone === 'violet' ? '#7C3AED' : k.tone === 'cyan' ? '#0891B2' : k.tone === 'success' ? '#059669' : '#2559E6'}
                  label={`${k.label} trend across the demonstration period`}
                />
              </div>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {/* Pending approvals */}
          <Card>
            <CardHeader
              title="Pending approvals"
              description="AI proposals that cannot execute until a human approves them."
              action={
                <LinkButton to="/app/review" size="sm" variant="secondary" iconRight={<ArrowRight className="h-3 w-3" />}>
                  Open queue
                </LinkButton>
              }
            />
            <ul className="divide-y divide-line">
              {proposed.slice(0, 3).map((t) => {
                const owner = memberById(t.ownerId)!
                return (
                  <li key={t.id} className="px-4 py-3 transition-colors hover:bg-surface-sunken/60">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-violet-50 text-violet-600">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link to={`/app/tasks/${t.id}`} className="text-[13px] font-semibold text-ink hover:text-primary-700">
                          {t.title}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge tone="violet">Proposed</Badge>
                          <ConfidenceBadge confidence={t.confidence} />
                          {t.needsDeadline && <Badge tone="warning">No deadline set</Badge>}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-soft">
                          <span className="flex items-center gap-1">
                            <Avatar initials={owner.initials} tone={owner.tone} size="xs" /> {owner.name}
                          </span>
                          <span>{t.deadline ? fmtDate(t.deadline) : 'Deadline missing'}</span>
                          <span className="truncate">From {meetingById(t.meetingId)?.title}</span>
                        </div>
                      </div>
                      <Link
                        to={`/app/tasks/${t.id}`}
                        className="hidden shrink-0 rounded-md p-1.5 text-ink-faint hover:bg-slate-100 hover:text-ink sm:block"
                        aria-label={`Open evidence for ${t.title}`}
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
              <p className="text-[11px] text-ink-soft">
                {proposed.length} proposed · {proposed.filter((t) => t.needsDeadline).length} missing a deadline
              </p>
              <Link to="/app/review" className="text-[11.5px] font-semibold text-primary-700 hover:underline">
                Set deadlines & approve
              </Link>
            </div>
          </Card>

          {/* Project execution health */}
          <Card>
            <CardHeader
              title="Project execution health"
              description="Derived from approved tasks, overdue items and open decisions."
              action={<LinkButton to="/app/projects/p_v2" size="sm" variant="ghost" iconRight={<ArrowRight className="h-3 w-3" />}>View project</LinkButton>}
            />
            <ul className="divide-y divide-line">
              {projects.map((p) => {
                const projectTasks = tasks.filter((t) => t.projectId === p.id && (t.approval === 'approved' || t.approval === 'edited'))
                const done = projectTasks.filter((t) => t.status === 'Completed').length
                const pct = projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 0
                return (
                  <li key={p.id} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/app/projects/${p.id}`}
                          className="text-[13px] font-semibold text-ink hover:text-primary-700"
                        >
                          {p.name}
                        </Link>
                        <p className="text-[11px] text-ink-soft">
                          {done}/{projectTasks.length} tasks complete · target {fmtDate(p.targetDate)}
                        </p>
                      </div>
                      <Badge
                        tone={p.status === 'At risk' ? 'warning' : p.status === 'On track' ? 'success' : 'neutral'}
                        dot={p.status === 'At risk' ? 'bg-warning-500' : p.status === 'On track' ? 'bg-success-500' : 'bg-ink-faint'}
                      >
                        {p.status}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <Progress value={pct} tone={p.status === 'At risk' ? 'warning' : 'primary'} label={`${p.name} completion`} />
                      <span className="w-8 text-right text-[11px] font-semibold text-ink-soft">{pct}%</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </Card>

          {/* Recent meetings */}
          <Card>
            <CardHeader
              title="Recent meetings"
              description="Processed conversations and their execution output."
              action={<LinkButton to="/app/meetings" size="sm" variant="ghost" iconRight={<ArrowRight className="h-3 w-3" />}>All meetings</LinkButton>}
            />
            <Table label="Recent meetings">
              <thead>
                <tr>
                  <Th>Meeting</Th>
                  <Th className="hidden sm:table-cell">Decisions</Th>
                  <Th className="hidden sm:table-cell">Tasks</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {meetings.slice(0, 4).map((m) => (
                  <tr key={m.id} className="hover:bg-surface-sunken/60">
                    <Td>
                      <Link to={`/app/meetings/${m.id}`} className="font-semibold text-ink hover:text-primary-700">
                        {m.title}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-ink-soft">
                        {fmtDate(m.date)} · {m.duration} · {m.participants.length} participants
                      </p>
                    </Td>
                    <Td className="hidden sm:table-cell">{m.decisions.length}</Td>
                    <Td className="hidden sm:table-cell">
                      {m.tasks.length > 0 ? m.tasks.length : tasks.filter((t) => t.meetingId === m.id).length}
                    </Td>
                    <Td>
                      <Badge
                        tone={m.status === 'Needs review' ? 'warning' : 'success'}
                        dot={m.status === 'Needs review' ? 'bg-warning-500' : 'bg-success-500'}
                      >
                        {m.status}
                      </Badge>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </div>

        <div className="space-y-4">
          {/* Upcoming deadlines */}
          <Card>
            <CardHeader title="Upcoming deadlines" description="Next five days, demonstration clock." icon={<CalendarClock className="h-4 w-4 text-ink-soft" />} />
            <ul className="divide-y divide-line">
              {upcoming.length === 0 && <li><EmptyState compact title="No upcoming deadlines" description="Approved tasks with dates appear here." /></li>}
              {upcoming.map((t) => {
                const d = daysUntil(t.deadline)
                return (
                  <li key={t.id} className="flex items-start gap-2.5 px-4 py-2.5">
                    <span
                      className={cn(
                        'mt-0.5 flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-sm border text-center',
                        d !== null && d <= 2 ? 'border-warning-100 bg-warning-50 text-warning-700' : 'border-line bg-surface-sunken text-ink-muted',
                      )}
                    >
                      <span className="text-[8px] font-semibold uppercase leading-none">{fmtShort(t.deadline).split(' ')[0]}</span>
                      <span className="text-[12px] font-bold leading-tight">{fmtShort(t.deadline).split(' ')[1]}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link to={`/app/tasks/${t.id}`} className="block truncate text-[12.5px] font-semibold text-ink hover:text-primary-700">
                        {t.title}
                      </Link>
                      <p className="text-[10.5px] text-ink-soft">
                        {memberById(t.ownerId)?.name} · {deadlineLabel(t.deadline)}
                      </p>
                    </div>
                    <span className={cn('mt-1 h-1.5 w-1.5 shrink-0 rounded-full', priorityStyles[t.priority].dot)} aria-hidden="true" />
                  </li>
                )
              })}
            </ul>
            {overdue.length > 0 && (
              <div className="border-t border-line bg-danger-50/40 px-4 py-2.5">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-danger-700">
                    <TriangleAlert className="h-3 w-3" aria-hidden="true" /> {overdue.length} overdue
                  </p>
                  <Link to="/app/tasks?filter=overdue" className="text-[11px] font-semibold text-danger-700 hover:underline">
                    View
                  </Link>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-ink-soft">{overdue.map((t) => t.title).join(' · ')}</p>
              </div>
            )}
          </Card>

          {/* AI recommendations */}
          <Card className="border-primary-100">
            <CardHeader
              title="AI recommendations"
              description="Generated suggestions — not approved decisions."
              icon={<Sparkles className="h-4 w-4 text-violet-500" />}
              action={<Badge tone="violet">AI generated</Badge>}
            />
            <ul className="divide-y divide-line">
              {[
                {
                  title: 'Ask Sana Kapoor for a regression end date before approving',
                  why: 'Task t_p2 has no deadline because the meeting explicitly declined to set one.',
                  href: '/app/tasks/t_p2',
                  action: 'Open task',
                },
                {
                  title: 'Resolve the launch-date conflict before notifying GTM',
                  why: 'The approved 30 Oct decision conflicts with the proposed 15 Nov date.',
                  href: '/app/conflicts',
                  action: 'Review',
                },
                {
                  title: 'Re-baseline two milestones if 15 Nov is approved',
                  why: 'QA regression and launch milestones are still dated against 30 Oct.',
                  href: '/app/projects/p_v2',
                  action: 'View timeline',
                },
              ].map((r) => (
                <li key={r.title} className="px-4 py-3">
                  <p className="text-[12.5px] font-semibold leading-snug text-ink">{r.title}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft">{r.why}</p>
                  <Link to={r.href} className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline">
                    {r.action} <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-4 py-2.5">
              <p className="text-[10.5px] leading-relaxed text-ink-faint">
                Suggestions are derived from demo records. They do not execute actions and contain no fabricated dates.
              </p>
            </div>
          </Card>

          {/* Activity */}
          <Card>
            <CardHeader
              title="Recent activity"
              description="Who changed what, and when."
              action={<LinkButton to="/app/audit" size="sm" variant="ghost">Audit</LinkButton>}
            />
            <ul className="divide-y divide-line">
              {audit.slice(0, 5).map((a) => (
                <li key={a.id} className="flex gap-2.5 px-4 py-2.5">
                  <span
                    className={cn(
                      'mt-1 h-1.5 w-1.5 shrink-0 rounded-full',
                      a.source === 'Agent' ? 'bg-violet-500' : a.source === 'Integration' ? 'bg-cyan-500' : 'bg-primary-500',
                    )}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[12px] leading-snug text-ink">
                      <span className="font-semibold">{a.actor}</span> {a.action.toLowerCase()}
                    </p>
                    <p className="truncate text-[10.5px] text-ink-soft">{a.resource}</p>
                    <p className="text-[10px] text-ink-faint">{relativeTime(a.time)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <div className="rounded-lg border border-line bg-gradient-to-br from-navy-900 to-navy-800 p-4 text-white">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <p className="text-[12.5px] font-semibold">Execution signal</p>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/60">
              {completed.length} of {tasks.length} tasks complete. {proposed.length} proposed tasks are blocked at the human
              approval gate.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <LinkButton to="/app/review" size="sm" variant="dark" iconRight={<ArrowRight className="h-3 w-3" />}>
                Clear the queue
              </LinkButton>
              <Link to="/app/analytics" className="text-[11px] font-semibold text-white/65 hover:text-white">
                Analytics
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed border-line-strong bg-white/60 px-3 py-2 text-[11px] text-ink-soft">
        <Users className="h-3.5 w-3.5" aria-hidden="true" />
        Workspace: Northwind Labs · Role: {currentUser.role} · You can view all V2 project records.
        <span className="text-ink-faint">Access is simulated for this prototype.</span>
      </div>
    </div>
  )
}
