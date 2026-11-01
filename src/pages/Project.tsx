import { Link, useParams } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDashed,
  Flag,
  GitCommitHorizontal,
  Radar,
  ShieldAlert,
  Sparkles,
  Target,
  TriangleAlert,
  Users,
} from 'lucide-react'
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
  PriorityBadge,
  Progress,
  StatusBadge,
} from '../components/ui'
import { projectById } from '../lib/data'
import { useApp } from '../lib/store'
import { cn, daysUntil, deadlineLabel, fmtDate, fmtShort, percent } from '../lib/utils'
import NotFound from './NotFound'

export default function Project() {
  const { id } = useParams()
  const project = projectById(id ?? '')
  const { tasks, decisions, conflicts, meetings } = useApp()
  if (!project) return <NotFound />

  const projectTasks = tasks.filter((t) => t.projectId === project.id)
  const approvedTasks = projectTasks.filter((t) => t.approval === 'approved' || t.approval === 'edited')
  const proposedTasks = projectTasks.filter((t) => t.approval === 'proposed')
  const done = approvedTasks.filter((t) => t.status === 'Completed')
  const completion = percent(done.length, approvedTasks.length)
  const projectMeetings = meetings.filter((m) => m.projectId === project.id)
  const projectDecisions = decisions.filter((d) => projectMeetings.some((m) => m.id === d.meetingId))
  const openConflict = conflicts.find((c) => c.id === 'c1' && c.status === 'Open')
  const approvedLaunch = decisions.find((d) => d.id === 'd1')
  const proposedLaunch = decisions.find((d) => d.id === 'd3')
  const launchDecision = approvedLaunch?.status === 'approved' ? approvedLaunch : proposedLaunch?.status === 'approved' ? proposedLaunch : approvedLaunch
  const launchMilestone = project.milestones.find((m) => m.title === 'Launch')
  const overdue = approvedTasks.filter((t) => t.status !== 'Completed' && (daysUntil(t.deadline) ?? 0) < 0)
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <>
            <DemoTag />
            <Badge tone={project.status === 'At risk' ? 'warning' : 'success'} dot={project.status === 'At risk' ? 'bg-warning-500' : 'bg-success-500'}>
              {project.status}
            </Badge>
            <span className="text-caption text-ink-soft">{projectMeetings.length} meetings · {projectDecisionCount(projectDecisions)} decisions</span>
          </>
        }
        title={project.name}
        description={project.description}
        actions={
          <>
            <LinkButton to="/app/tasks" variant="secondary" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>Open tasks</LinkButton>
            <LinkButton to={`/app/conflicts`} icon={<ShieldAlert className="h-3.5 w-3.5" />}>Project risks</LinkButton>
          </>
        }
      />

      {openConflict && (
        <Banner
          tone="warning"
          title="Execution risk: the launch date is still unconfirmed"
          action={<LinkButton to="/app/conflicts" size="sm" variant="secondary">Review</LinkButton>}
        >
          The approved date is {fmtDate(launchDecision?.effectiveDate)}. A proposal to move it to {fmtDate(proposedLaunch?.effectiveDate)} is
          open. {proposedTasks.length} proposed tasks are not part of this project plan until approved.
        </Banner>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Completion', value: `${completion}%`, hint: `${done.length} of ${approvedTasks.length} approved tasks`, icon: Target, progress: completion },
          { label: 'Approved launch date', value: fmtDate(launchDecision?.effectiveDate), hint: openConflict ? 'Conflict review open' : 'Approved in memory', icon: Flag },
          { label: 'Team', value: `${project.memberIds.length}`, hint: 'Project members with access', icon: Users },
          { label: 'Overdue', value: `${overdue.length}`, hint: overdue.length ? 'Needs attention this week' : 'Nothing overdue', icon: TriangleAlert },
        ].map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label} className="p-4">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-soft">{s.label}</p>
                  <p className={cn('mt-1 truncate font-bold tracking-tight text-ink', s.label === 'Approved launch date' ? 'text-[18px]' : 'text-[24px] leading-none')}>
                    {s.value}
                  </p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-sunken text-ink-soft">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-ink-soft">{s.hint}</p>
              {typeof s.progress === 'number' && <Progress value={s.progress} className="mt-2" tone={project.status === 'At risk' ? 'warning' : 'primary'} label="Project completion" />}
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Milestones"
              description="Timeline dates are demonstration data. Launch is derived from the approved decision in memory."
              action={<Badge tone="neutral">{fmtShort(project.milestones[0].date)} → {fmtShort(launchDecision?.effectiveDate)}</Badge>}
            />
            <div className="px-5 py-4">
              <ol className="relative space-y-3 border-l border-line pl-5">
                {project.milestones.map((m) => {
                  const isLaunch = m.title === 'Launch'
                  const date = isLaunch ? launchDecision?.effectiveDate ?? m.date : m.date
                  const status = isLaunch && openConflict ? 'At risk' : m.status
                  return (
                    <li key={m.id} className="relative">
                      <span
                        className={cn(
                          'absolute -left-[27px] top-1 flex h-3 w-3 items-center justify-center rounded-full border-2 border-white',
                          status === 'Complete' ? 'bg-success-500' : status === 'At risk' ? 'bg-warning-500' : status === 'In progress' ? 'bg-primary-500' : 'bg-line-strong',
                        )}
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[12.5px] font-semibold text-ink">{m.title}</p>
                          <p className="text-[10.5px] text-ink-soft">
                            {fmtDate(date)} {isLaunch && openConflict && '· proposed change to 15 Nov'}
                          </p>
                        </div>
                        <Badge
                          tone={status === 'Complete' ? 'success' : status === 'At risk' ? 'warning' : status === 'In progress' ? 'primary' : 'neutral'}
                          dot={status === 'Complete' ? 'bg-success-500' : status === 'At risk' ? 'bg-warning-500' : status === 'In progress' ? 'bg-primary-500' : 'bg-ink-faint'}
                        >
                          {status}
                        </Badge>
                      </div>
                      {isLaunch && launchDecision && (
                        <p className="mt-1 flex items-center gap-1 text-[10.5px] text-ink-faint">
                          <GitCommitHorizontal className="h-2.5 w-2.5" aria-hidden="true" />
                          From {launchDecision.title.toLowerCase()}
                        </p>
                      )}
                    </li>
                  )
                })}
              </ol>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Approved work"
              description={proposedTasks.length ? `${proposedTasks.length} proposed tasks are excluded until approved.` : 'All extracted tasks have been reviewed.'}
              action={<LinkButton to="/app/tasks?project=p_v2" size="sm" variant="ghost" iconRight={<ArrowRight className="h-3 w-3" />}>All tasks</LinkButton>}
            />
            <ul className="divide-y divide-line">
              {approvedTasks.slice(0, 8).map((t) => {
                const days = daysUntil(t.deadline)
                return (
                  <li key={t.id} className="flex items-start gap-3 px-4 py-2.5">
                    <span className={cn('mt-1 h-2 w-2 shrink-0 rounded-full', t.status === 'Completed' ? 'bg-success-500' : 'bg-line-strong')} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <Link to={`/app/tasks/${t.id}`} className={cn('text-[12.5px] font-medium hover:text-primary-700', t.status === 'Completed' ? 'text-ink-soft line-through decoration-line-strong' : 'text-ink')}>
                        {t.title}
                      </Link>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-ink-soft">
                        <span>{project.memberIds.includes(t.ownerId) ? '' : ''}{t.ownerId === 'u_avery' ? 'Avery Chen' : t.ownerId === 'u_marcus' ? 'Marcus Alvi' : t.ownerId === 'u_dana' ? 'Dana Whitfield' : t.ownerId === 'u_sana' ? 'Sana Kapoor' : t.ownerId === 'u_ravi' ? 'Ravi Menon' : t.ownerId === 'u_jonas' ? 'Jonas Berg' : t.ownerId === 'u_lena' ? 'Lena Ortiz' : 'Mei Lin'}</span>
                        <span>·</span>
                        <span className={cn(days !== null && days < 0 && t.status !== 'Completed' && 'font-semibold text-danger-600')}>
                          {t.deadline ? `${fmtShort(t.deadline)} · ${deadlineLabel(t.deadline)}` : 'No deadline'}
                        </span>
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <PriorityBadge priority={t.priority} />
                      <StatusBadge status={t.status} />
                    </div>
                  </li>
                )
              })}
            </ul>
            {approvedTasks.length === 0 && <EmptyState title="No approved tasks yet" description="Approve proposals in the review queue to populate this project." action={<LinkButton to="/app/review" size="sm">Review queue</LinkButton>} />}
            {proposedTasks.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-violet-50/40 px-4 py-2.5">
                <p className="flex items-center gap-1.5 text-[11px] text-violet-700">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {proposedTasks.length} AI proposals are waiting for human approval
                </p>
                <LinkButton to="/app/review" size="sm" variant="secondary">Review</LinkButton>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Decision record" description="Approved decisions carry weight; superseded records stay visible." />
            <ul className="divide-y divide-line">
              {projectDecisions.map((d) => (
                <li key={d.id} className="px-4 py-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-ink">{d.title}</p>
                      <p className="mt-0.5 text-[10.5px] text-ink-soft">{fmtDate(d.decidedOn)} · {d.meetingId.toUpperCase()} · effective {fmtShort(d.effectiveDate)}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <ConfidenceBadge confidence={d.confidence} />
                      <Badge tone={d.status === 'approved' ? 'success' : d.status === 'proposed' ? 'violet' : d.status === 'rejected' ? 'danger' : 'neutral'}>{d.status}</Badge>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Team" description="Members with access to this project." action={<LinkButton to="/app/team" size="sm" variant="ghost">Manage</LinkButton>} />
            <ul className="divide-y divide-line">
              {project.memberIds.slice(0, 6).map((mid) => {
                const m = memberCard(mid)
                return (
                  <li key={mid} className="flex items-center gap-2.5 px-4 py-2.5">
                    <Avatar initials={m.initials} tone={m.tone} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-medium text-ink">{m.name}</p>
                      <p className="truncate text-[10.5px] text-ink-soft">{m.title}</p>
                    </div>
                    <Badge tone="neutral">{m.role}</Badge>
                  </li>
                )
              })}
            </ul>
            <div className="border-t border-line px-4 py-2.5">
              <Link to="/app/team?tab=permissions" className="flex items-center justify-between text-[11px] font-semibold text-primary-700 hover:underline">
                View permission matrix
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </Card>

          <Card>
            <CardHeader title="Risks" icon={<Radar className="h-4 w-4 text-warning-600" />} />
            <ul className="divide-y divide-line">
              {project.risks.map((r) => (
                <li key={r.id} className="px-4 py-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12px] leading-snug text-ink">{r.title}</p>
                    <Badge tone={r.severity === 'High' ? 'danger' : r.severity === 'Medium' ? 'warning' : 'neutral'} dot={r.severity === 'High' ? 'bg-danger-500' : r.severity === 'Medium' ? 'bg-warning-500' : 'bg-ink-faint'}>
                      {r.severity}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-ink-soft">Owner: {r.owner}</p>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Dependencies" description="Blocking relationships between approved tasks." />
            <ul className="space-y-2.5 px-4 py-3">
              {approvedTasks.filter((t) => t.dependencies.length > 0).slice(0, 4).map((t) => (
                <li key={t.id} className="text-[11.5px]">
                  <Link to={`/app/tasks/${t.id}`} className="font-semibold text-ink hover:text-primary-700">{t.title}</Link>
                  <ul className="mt-1 space-y-1 border-l border-line pl-2.5">
                    {t.dependencies.map((dep) => {
                      const d = tasks.find((x) => x.id === dep)
                      if (!d) return null
                      return (
                        <li key={dep} className="flex items-center justify-between gap-2">
                          <Link to={`/app/tasks/${dep}`} className="truncate text-ink-muted hover:text-primary-700">{d.title}</Link>
                          <StatusBadge status={d.status} />
                        </li>
                      )
                    })}
                  </ul>
                </li>
              ))}
              {approvedTasks.every((t) => t.dependencies.length === 0) && (
                <li><EmptyState compact title="No blocking dependencies" /></li>
              )}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Meetings in this project" />
            <ul className="divide-y divide-line">
              {projectMeetings.map((m) => (
                <li key={m.id} className="px-4 py-2.5">
                  <Link to={`/app/meetings/${m.id}`} className="text-[12px] font-medium text-ink hover:text-primary-700">{m.title}</Link>
                  <p className="text-[10.5px] text-ink-soft">{fmtDate(m.date)} · {m.duration}</p>
                </li>
              ))}
            </ul>
          </Card>

          <div className="rounded-lg border border-line bg-navy-900 p-4 text-white">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold">
              <CircleDashed className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              Execution feedback
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/60">
              Approved work is tracked daily. Overdue items and unresolved decision conflicts feed the next meeting review.
            </p>
            <LinkButton to="/app/analytics" size="sm" variant="dark" className="mt-2.5" iconRight={<ArrowRight className="h-3 w-3" />}>
              View analytics
            </LinkButton>
          </div>
        </div>
      </div>
    </div>
  )
}

function projectDecisionCount(list: { id: string }[]) {
  return list.length
}

function memberCard(id: string) {
  const map: Record<string, { name: string; initials: string; title: string; role: string; tone: string }> = {
    u_avery: { name: 'Avery Chen', initials: 'AC', title: 'Product Operations Lead', role: 'Project Manager', tone: 'bg-primary-600 text-white' },
    u_marcus: { name: 'Marcus Alvi', initials: 'MA', title: 'Product Lead', role: 'Team Leader', tone: 'bg-violet-500 text-white' },
    u_dana: { name: 'Dana Whitfield', initials: 'DW', title: 'Engineering Lead', role: 'Team Leader', tone: 'bg-navy-700 text-white' },
    u_sana: { name: 'Sana Kapoor', initials: 'SK', title: 'QA Lead', role: 'Member', tone: 'bg-cyan-500 text-navy-900' },
    u_ravi: { name: 'Ravi Menon', initials: 'RM', title: 'Design Lead', role: 'Member', tone: 'bg-emerald-500 text-white' },
    u_jonas: { name: 'Jonas Berg', initials: 'JB', title: 'Backend Engineer', role: 'Member', tone: 'bg-amber-500 text-navy-900' },
    u_lena: { name: 'Lena Ortiz', initials: 'LO', title: 'Customer Success Lead', role: 'Member', tone: 'bg-rose-500 text-white' },
    u_mei: { name: 'Mei Lin', initials: 'ML', title: 'Security & Compliance', role: 'Administrator', tone: 'bg-slate-600 text-white' },
  }
  return map[id] ?? { name: 'Member', initials: '--', title: 'Unknown', role: 'Member', tone: 'bg-slate-400 text-white' }
}
