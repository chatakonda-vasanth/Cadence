import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCheck,
  ExternalLink,
  Fingerprint,
  Info,
  Lock,
  ShieldCheck,
  Sparkles,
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
  Checkbox,
  ConfidenceBadge,
  DemoTag,
  EmptyState,
  Field,
  Input,
  LinkButton,
  Modal,
  PageHeader,
  PriorityBadge,
  Select,
  StatusBadge,
} from '../components/ui'
import { useApp } from '../lib/store'
import { evidenceById, memberById, members, meetingById } from '../lib/data'
import { cn, deadlineLabel, fmtDate, fmtDateTime } from '../lib/utils'

export default function Review() {
  const { tasks, decisions, conflicts, approveTasks, updateTask, toast } = useApp()
  const navigate = useNavigate()
  const proposed = tasks.filter((t) => t.approval === 'proposed')
  const openConflict = conflicts.find((c) => c.status === 'Open')
  const [selected, setSelected] = useState<string[]>(proposed.map((t) => t.id))
  const [deadlines, setDeadlines] = useState<Record<string, string>>(
    Object.fromEntries(proposed.map((t) => [t.id, t.deadline ? t.deadline.slice(0, 10) : ''])),
  )
  const [owners, setOwners] = useState<Record<string, string>>(Object.fromEntries(proposed.map((t) => [t.id, t.ownerId])))
  const [expanded, setExpanded] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [conflictAck, setConflictAck] = useState(false)

  useEffect(() => {
    setSelected((prev) => prev.filter((id) => proposed.some((t) => t.id === id)))
    setDeadlines((prev) => {
      const next = { ...prev }
      proposed.forEach((t) => {
        if (!(t.id in next)) next[t.id] = t.deadline ? t.deadline.slice(0, 10) : ''
      })
      return next
    })
  }, [proposed.length])

  const missing = selected.filter((id) => {
    const t = tasks.find((x) => x.id === id)
    return t?.needsDeadline || (!deadlines[id] && !t?.deadline)
  })

  const selectedTasks = useMemo(() => tasks.filter((t) => selected.includes(t.id)), [tasks, selected])

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const proceed = () => {
    setAttempted(true)
    if (missing.length) {
      toast({ tone: 'warning', title: 'Deadline required', description: 'Set a date for every selected task before approving.' })
      return
    }
    if (openConflict && !conflictAck) {
      toast({ tone: 'warning', title: 'Conflict acknowledgement required', description: 'Review the open launch-date conflict or acknowledge that it stays open.' })
      return
    }
    setConfirmOpen(true)
  }

  const approve = () => {
    selectedTasks.forEach((t) => {
      if (deadlines[t.id] && deadlines[t.id] !== (t.deadline ?? '').slice(0, 10)) {
        updateTask(t.id, { deadline: deadlines[t.id], needsDeadline: false }, `Human-set deadline ${fmtDate(deadlines[t.id])} before approval.`)
      }
      if (owners[t.id] && owners[t.id] !== t.ownerId) {
        updateTask(t.id, { ownerId: owners[t.id] }, `Owner changed to ${memberById(owners[t.id])?.name} before approval.`)
      }
    })
    approveTasks(selected)
    setConfirmOpen(false)
    window.setTimeout(() => navigate('/app/projects/p_v2'), 700)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <>
            <DemoTag />
            <Badge tone="violet" icon={<Sparkles className="h-3 w-3" />}>{proposed.length} AI proposals</Badge>
            <span className="text-caption text-ink-soft">Human approval gate</span>
          </>
        }
        title="Review & approve"
        description="Nothing on this page has been published. Approving moves selected tasks into the internal project workspace; it does not notify Jira, Linear, Slack or anyone by email."
        actions={
          <LinkButton to="/app/meetings/m2/summary" variant="secondary" icon={<ExternalLink className="h-3.5 w-3.5" />}>
            View source summary
          </LinkButton>
        }
      />

      {proposed.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CheckCheck className="h-4 w-4" />}
            title="Everything is approved"
            description="There are no pending AI proposals in this workspace. New extractions appear here after processing."
            action={<LinkButton to="/app/projects/p_v2" size="sm">Open project workspace</LinkButton>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div className="space-y-4">
            {openConflict && (
              <Banner
                tone="warning"
                title="A decision conflict is still open"
                icon={<TriangleAlert className="h-4 w-4" aria-hidden="true" />}
                action={<LinkButton to="/app/conflicts" size="sm" variant="secondary">Review conflict</LinkButton>}
              >
                <p className="text-[12px] leading-relaxed">
                  The approved 30 Oct launch date conflicts with the proposed 15 Nov date. Task approvals below can proceed because they
                  are internal work. The launch date itself cannot change until the conflict is resolved.
                </p>
                <div className="mt-2">
                  <Checkbox
                    id="conflict-ack"
                    checked={conflictAck}
                    onChange={setConflictAck}
                    label="I understand the launch date remains 30 Oct until the conflict is resolved."
                  />
                </div>
              </Banner>
            )}

            <Card>
              <CardHeader
                title="Proposed tasks"
                description="Each task carries evidence, an owner and a confidence category."
                action={
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelected(selected.length === proposed.length ? [] : proposed.map((t) => t.id))}
                  >
                    {selected.length === proposed.length ? 'Clear all' : 'Select all'}
                  </Button>
                }
              />
              <ul className="divide-y divide-line">
                {proposed.map((t) => {
                  const owner = memberById(owners[t.id] ?? t.ownerId)
                  const ev = evidenceById(t.evidenceId)
                  const segment = ev ? meetingById(ev.meetingId)?.segments.find((s) => s.id === ev.segmentId) : null
                  const isMissing = selected.includes(t.id) && attempted && missing.includes(t.id)
                  const isExpanded = expanded === t.id
                  return (
                    <li key={t.id} className={cn('px-4 py-3', isMissing && 'bg-danger-50/30')}>
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id={`select-${t.id}`}
                          checked={selected.includes(t.id)}
                          onChange={() => toggle(t.id)}
                          className="mt-1 h-4 w-4 rounded-xs accent-primary-600"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <label htmlFor={`select-${t.id}`} className="cursor-pointer text-[13px] font-semibold leading-snug text-ink">
                              {t.title}
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                              <PriorityBadge priority={t.priority} />
                              <ConfidenceBadge confidence={t.confidence} />
                            </div>
                          </div>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">{t.description}</p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-ink-soft">
                            <span className="flex items-center gap-1.5">
                              <Avatar initials={owner?.initials ?? ''} tone={owner?.tone} size="xs" /> {owner?.name}
                            </span>
                            <span className="flex items-center gap-1">
                              <CalendarClock className="h-3 w-3" aria-hidden="true" />
                              {deadlines[t.id] ? deadlineLabel(deadlines[t.id]) : <span className="font-semibold text-warning-700">No deadline</span>}
                            </span>
                            <span className="truncate">Evidence {t.evidenceId.toUpperCase()}</span>
                            <Link to={`/app/tasks/${t.id}`} className="font-semibold text-primary-700 hover:underline">
                              Inspect
                            </Link>
                          </div>

                          {(isMissing || t.needsDeadline) && (
                            <div className="mt-2 rounded-md border border-warning-200 bg-warning-50/70 p-2.5">
                              <p className="flex items-start gap-1.5 text-[11px] font-semibold text-warning-800">
                                <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                                A human-set deadline is required before approval
                              </p>
                              <p className="mt-0.5 text-[10.5px] leading-relaxed text-warning-800/80">
                                The meeting produced no date: “I am not giving you an end date until I see the cutover environment.” Set
                                the date you are willing to commit to.
                              </p>
                              <div className="mt-2 flex flex-wrap items-end gap-2">
                                <div className="w-40">
                                  <label htmlFor={`deadline-${t.id}`} className="mb-1 block text-[10.5px] font-semibold text-ink">
                                    Deadline
                                  </label>
                                  <Input
                                    id={`deadline-${t.id}`}
                                    type="date"
                                    value={deadlines[t.id] ?? ''}
                                    invalid={isMissing}
                                    onChange={(e) => setDeadlines({ ...deadlines, [t.id]: e.target.value })}
                                    className="h-8 text-[12px]"
                                  />
                                </div>
                                <p className="pb-1 text-[10px] text-warning-800/70">Recorded as human-supplied, not AI-generated.</p>
                              </div>
                            </div>
                          )}

                          <button
                            onClick={() => setExpanded(isExpanded ? null : t.id)}
                            aria-expanded={isExpanded}
                            className="mt-1.5 text-[11px] font-semibold text-ink-soft hover:text-ink"
                          >
                            {isExpanded ? 'Hide details' : 'Show evidence & ownership'}
                          </button>

                          {isExpanded && (
                            <div className="mt-2 space-y-2.5 rounded-md border border-line bg-surface-sunken/60 p-2.5">
                              {segment && (
                                <blockquote className="border-l-2 border-primary-300 pl-2.5 text-[11.5px] leading-relaxed text-ink">
                                  “{segment.text}”
                                  <footer className="mt-0.5 text-[10px] text-ink-soft">
                                    {segment.speaker} · {segment.start} · {t.confidence} confidence
                                  </footer>
                                </blockquote>
                              )}
                              <div className="grid gap-2 sm:grid-cols-2">
                                <div>
                                  <label htmlFor={`owner-${t.id}`} className="mb-1 block text-[10.5px] font-semibold text-ink">
                                    Owner
                                  </label>
                                  <Select
                                    id={`owner-${t.id}`}
                                    value={owners[t.id] ?? t.ownerId}
                                    onChange={(e) => setOwners({ ...owners, [t.id]: e.target.value })}
                                    className="h-8 text-[12px]"
                                  >
                                    {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                                  </Select>
                                </div>
                                <div>
                                  <label htmlFor={`date-${t.id}`} className="mb-1 block text-[10.5px] font-semibold text-ink">
                                    Deadline
                                  </label>
                                  <Input
                                    id={`date-${t.id}`}
                                    type="date"
                                    value={deadlines[t.id] ?? ''}
                                    onChange={(e) => setDeadlines({ ...deadlines, [t.id]: e.target.value })}
                                    className="h-8 text-[12px]"
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                          <StatusBadge status={t.status} />
                          {deadlines[t.id] && !t.needsDeadline && (
                            <span className="text-[10px] text-ink-faint">{fmtDate(deadlines[t.id])}</span>
                          )}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
              <div className="flex flex-col gap-2 border-t border-line bg-surface-sunken/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-ink-soft">
                  {selected.length} of {proposed.length} selected
                  {missing.length > 0 && <span className="ml-1 font-semibold text-danger-600">· {missing.length} missing a deadline</span>}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setSelected([])}>Deselect all</Button>
                  <Button onClick={proceed} icon={<Check className="h-3.5 w-3.5" />} disabled={selected.length === 0}>
                    Approve selected
                  </Button>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Proposed decisions"
                description="Decision changes are governed by the conflict review, not this queue."
                action={<Badge tone="warning">{decisions.filter((d) => d.status === 'proposed').length} awaiting resolution</Badge>}
              />
              <ul className="divide-y divide-line">
                {decisions.filter((d) => d.status === 'proposed').map((d) => (
                  <li key={d.id} className="flex flex-wrap items-start justify-between gap-2 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-ink">{d.title}</p>
                      <p className="mt-0.5 text-[11px] text-ink-soft">
                        {meetingById(d.meetingId)?.title} · proposed {fmtDateTime(d.decidedOn)}
                      </p>
                      <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-ink-muted">{d.impact}</p>
                    </div>
                    <LinkButton to="/app/conflicts" size="sm" variant="secondary" iconRight={<ArrowRight className="h-3 w-3" />}>
                      Resolve
                    </LinkButton>
                  </li>
                ))}
              </ul>
              <div className="border-t border-line px-4 py-2.5">
                <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
                  <Lock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  A proposed date never replaces an approved decision automatically.
                </p>
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader title="Approval checklist" description="What will happen when you approve." />
              <ul className="space-y-2 px-4 py-3">
                {[
                  ['Internally published', 'Selected tasks appear in the V2 Product Launch workspace.'],
                  ['No external writes', 'Jira, Linear and Slack are not contacted in this prototype.'],
                  ['Audit entry', 'Actor, time and changed fields are recorded.'],
                  ['Evidence preserved', 'Each task keeps its transcript reference.'],
                  ['Decisions untouched', 'Launch date remains 30 Oct until the conflict is resolved.'],
                ].map(([title, body]) => (
                  <li key={title} className="flex gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-600" aria-hidden="true" />
                    <div>
                      <p className="text-[11.5px] font-semibold text-ink">{title}</p>
                      <p className="text-[10.5px] leading-relaxed text-ink-soft">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-line bg-surface-sunken/50 px-4 py-2.5">
                <p className="flex items-center gap-1.5 text-[10.5px] text-ink-faint">
                  <Fingerprint className="h-3 w-3" aria-hidden="true" />
                  Approver: Avery Chen · Project Manager
                </p>
              </div>
            </Card>

            <Card>
              <CardHeader title="Why review is required" icon={<ShieldCheck className="h-4 w-4 text-ink-soft" />} />
              <ul className="space-y-2 px-4 py-3 text-[11.5px] leading-relaxed text-ink-muted">
                <li className="flex gap-2"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />One task has no agreed deadline, so the agent refused to invent one.</li>
                <li className="flex gap-2"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />One proposed date conflicts with an approved decision.</li>
                <li className="flex gap-2"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />A deadline for load testing is inferred from cutover and labelled Medium confidence.</li>
              </ul>
              <div className="border-t border-line px-4 py-2.5">
                <Link to="/app/agents" className="flex items-center justify-between text-[11px] font-semibold text-primary-700 hover:underline">
                  How the agents work
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </Card>

            <Card>
              <CardHeader title="Access" description="Simulated role scope for this prototype." />
              <div className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <Avatar initials="AC" tone="bg-primary-600 text-white" size="sm" />
                  <div>
                    <p className="text-[12px] font-semibold text-ink">Avery Chen</p>
                    <p className="text-[10.5px] text-ink-soft">Project Manager · can approve project tasks</p>
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <Badge tone="success">Approve tasks</Badge>
                  <Badge tone="success">Edit deadlines</Badge>
                  <Badge tone="warning">Resolve decisions (needs Admin)</Badge>
                </div>
                <p className="mt-2 text-[10.5px] leading-relaxed text-ink-soft">
                  Organization Administrators can resolve decision conflicts. Project Managers can approve work inside their
                  projects. Viewers cannot approve anything. These are UX demonstrations, not enforced permissions.
                </p>
              </div>
            </Card>
          </div>
        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm human approval"
        description="This action is attributed to you and written to the audit history."
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button onClick={approve} icon={<CheckCheck className="h-3.5 w-3.5" />}>
              Approve {selected.length} task{selected.length === 1 ? '' : 's'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Banner tone="info" title="Internal workspace only" icon={<Users className="h-4 w-4" aria-hidden="true" />}>
            Approved tasks will appear in the V2 Product Launch project. No external tool will be updated and no one will be
            notified outside this demo.
          </Banner>
          <ul className="divide-y divide-line rounded-md border border-line">
            {selectedTasks.map((t) => (
              <li key={t.id} className="flex items-start justify-between gap-2 px-3 py-2">
                <div>
                  <p className="text-[12px] font-medium text-ink">{t.title}</p>
                  <p className="text-[10.5px] text-ink-soft">
                    {memberById(owners[t.id] ?? t.ownerId)?.name} · {deadlines[t.id] ? fmtDate(deadlines[t.id]) : 'No date'}
                  </p>
                </div>
                <ConfidenceBadge confidence={t.confidence} />
              </li>
            ))}
          </ul>
          {openConflict && (
            <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-warning-700">
              <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
              The launch-date conflict remains open after this approval. The 30 Oct decision remains authoritative.
            </p>
          )}
        </div>
      </Modal>
    </div>
  )
}
