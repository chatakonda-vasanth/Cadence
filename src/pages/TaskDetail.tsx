import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  FileText,
  Fingerprint,
  FolderKanban,
  Highlighter,
  Link2,
  Pencil,
  Quote,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  UserRound,
  X,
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
  Field,
  Input,
  LinkButton,
  Modal,
  PageHeader,
  PriorityBadge,
  Select,
  StatusBadge,
  Textarea,
} from '../components/ui'
import { useApp } from '../lib/store'
import { decisions, evidenceById, meetings, memberById, members, meetingById, projectById } from '../lib/data'
import type { Priority, TaskStatus } from '../lib/types'
import { approvalStyles, cn, daysUntil, deadlineLabel, fmtDate, fmtDateTime, relativeTime } from '../lib/utils'
import NotFound from './NotFound'

export default function TaskDetail() {
  const { id } = useParams()
  const { tasks, updateTask, approveTasks, rejectTask, setTaskStatus, toast } = useApp()
  const task = tasks.find((t) => t.id === id)
  const [editOpen, setEditOpen] = useState(false)
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [deadlineDraft, setDeadlineDraft] = useState(task?.deadline ?? '')
  const [draft, setDraft] = useState({
    title: '',
    description: '',
    ownerId: '',
    deadline: '',
    priority: 'Medium' as Priority,
    status: 'Backlog' as TaskStatus,
  })

  if (!task) return <NotFound />

  const owner = memberById(task.ownerId)
  const evidence = evidenceById(task.evidenceId)
  const meeting = meetingById(task.meetingId)
  const segment = meeting?.segments.find((s) => s.id === evidence?.segmentId)
  const project = projectById(task.projectId)
  const dependencies = tasks.filter((t) => task.dependencies.includes(t.id))
  const relatedEvidence = evidence ? decisions.filter((d) => d.meetingId === evidence.meetingId && d.evidenceId === evidence.id) : []
  const days = daysUntil(task.deadline)

  const openEdit = () => {
    setDraft({
      title: task.title,
      description: task.description,
      ownerId: task.ownerId,
      deadline: task.deadline ? task.deadline.slice(0, 10) : '',
      priority: task.priority,
      status: task.status,
    })
    setEditOpen(true)
  }

  const saveEdit = () => {
    const changes: string[] = []
    if (draft.title !== task.title) changes.push('title')
    if (draft.description !== task.description) changes.push('description')
    if (draft.ownerId !== task.ownerId) changes.push('owner')
    if ((draft.deadline || null) !== (task.deadline ? task.deadline.slice(0, 10) : null)) changes.push('deadline')
    if (draft.priority !== task.priority) changes.push('priority')
    if (draft.status !== task.status) changes.push('status')
    updateTask(
      task.id,
      {
        title: draft.title,
        description: draft.description,
        ownerId: draft.ownerId,
        deadline: draft.deadline || null,
        priority: draft.priority,
        status: draft.status,
        needsDeadline: !draft.deadline,
        approval: task.approval === 'approved' ? 'edited' : task.approval,
      },
      changes.length ? `Edited ${changes.join(', ')}.` : 'Saved with no changes.',
    )
    setEditOpen(false)
    toast({ tone: 'success', title: 'Task updated', description: changes.length ? `Changed ${changes.join(', ')}. Logged in audit history.` : 'No fields changed.' })
  }

  const confirmApprove = () => {
    if (!task.deadline && !deadlineDraft) return
    updateTask(task.id, { deadline: deadlineDraft || task.deadline, needsDeadline: false }, `Deadline confirmed as ${fmtDate(deadlineDraft || task.deadline)} before approval.`)
    approveTasks([task.id])
    setApproveOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link to="/app/tasks" className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Tasks
        </Link>
        <span className="text-ink-faint" aria-hidden="true">/</span>
        <span className="max-w-[220px] truncate text-[12px] font-medium text-ink-muted">{task.title}</span>
        <DemoTag label="Evidence view · demo" />
      </div>

      <PageHeader
        eyebrow={
          <>
            <Badge className={approvalStyles[task.approval].className} icon={task.approval === 'proposed' ? <Sparkles className="h-3 w-3" /> : undefined}>
              {approvalStyles[task.approval].label}
            </Badge>
            <ConfidenceBadge confidence={task.confidence} />
            {task.needsDeadline && <Badge tone="warning" icon={<CalendarClock className="h-3 w-3" />}>Deadline missing</Badge>}
          </>
        }
        title={task.title}
        description={task.description}
        actions={
          <>
            <Button variant="secondary" onClick={openEdit} icon={<Pencil className="h-3.5 w-3.5" />}>Edit task</Button>
            {task.approval === 'proposed' ? (
              <>
                <Button variant="ghost" onClick={() => setRejectOpen(true)} icon={<X className="h-3.5 w-3.5" />}>Reject</Button>
                <Button onClick={() => setApproveOpen(true)} icon={<Check className="h-3.5 w-3.5" />}>Approve task</Button>
              </>
            ) : (
              <LinkButton to={`/app/meetings/${task.meetingId}?evidence=${task.evidenceId}`} variant="primary" icon={<Quote className="h-3.5 w-3.5" />}>
                Open transcript
              </LinkButton>
            )}
          </>
        }
      />

      {task.needsDeadline && (
        <Banner
          tone="warning"
          title="This task cannot be approved without a deadline"
          action={<Button size="sm" variant="secondary" onClick={() => setApproveOpen(true)}>Set deadline</Button>}
        >
          Sana Kapoor committed to the regression testing but explicitly declined to give an end date in the meeting. Cadence left
          the field empty rather than inventing one.
        </Banner>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {/* Evidence panel */}
          <Card>
            <CardHeader
              title="Source evidence"
              description="The exact conversation moment this record came from."
              icon={<Highlighter className="h-4 w-4 text-primary-600" />}
              action={
                <div className="flex items-center gap-2">
                  {evidence && <Badge tone="neutral">Evidence {evidence.id.toUpperCase()}</Badge>}
                  <Badge tone="violet" icon={<Sparkles className="h-3 w-3" />}>Extracted by agent</Badge>
                </div>
              }
            />
            {evidence && segment && meeting ? (
              <>
                <blockquote className="border-l-[3px] border-primary-400 bg-surface-sunken/70 px-5 py-4 text-[14px] leading-relaxed text-ink">
                  “{segment.text}”
                </blockquote>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3 text-[11.5px] text-ink-soft">
                  <span className="flex items-center gap-1.5">
                    <Avatar
                      initials={segment.speaker.split(' ').map((n) => n[0]).join('')}
                      name={segment.speaker}
                      size="xs"
                      tone="bg-violet-500 text-white"
                    />
                    <span className="font-semibold text-ink">{segment.speaker}</span>
                  </span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" aria-hidden="true" />{segment.start}</span>
                  <span>Topic: {segment.topic}</span>
                  <Link
                    to={`/app/meetings/${meeting.id}?evidence=${evidence.id}`}
                    className="ml-auto flex items-center gap-1 font-semibold text-primary-700 hover:underline"
                  >
                    Open in transcript <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid gap-4 px-5 py-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Extraction explanation</p>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">{evidence.explanation}</p>
                    <div className="mt-3 space-y-1.5">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Why this classification</p>
                      {[
                        ['Owner named explicitly', task.confidence !== 'Low'],
                        ['Action verb present in quotation', true],
                        ['Deadline stated in the meeting', !!task.deadline &&
                          task.deadline !== '2026-11-11'],
                        ['Confidence category', task.confidence !== 'Low'],
                      ].map(([label, ok]) => (
                        <p key={label as string} className="flex items-center gap-1.5 text-[11.5px] text-ink-muted">
                          <span
                            className={cn(
                              'flex h-3.5 w-3.5 items-center justify-center rounded-full',
                              ok ? 'bg-success-50 text-success-600' : 'bg-warning-50 text-warning-600',
                            )}
                          >
                            {ok ? <Check className="h-2.5 w-2.5" /> : <TriangleAlert className="h-2.5 w-2.5" />}
                          </span>
                          {label as string}
                          {label === 'Deadline stated in the meeting' && !task.deadline && (
                            <span className="text-warning-700">— none stated</span>
                          )}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="rounded-md border border-line bg-surface-sunken/60 px-3 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Confidence</p>
                      <div className="mt-1 flex items-center gap-2">
                        <ConfidenceBadge confidence={task.confidence} />
                      </div>
                      <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-soft">
                        {task.confidence === 'High'
                          ? 'Explicit statement with an owner and action in the quotation.'
                          : task.confidence === 'Medium'
                            ? 'Partially specified: the action is clear but a required field (date or scope) is missing.'
                            : 'Weak signal. Human review required before any publication.'}
                      </p>
                    </div>
                    <div className="rounded-md border border-line bg-surface-sunken/60 px-3 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Source meeting</p>
                      <Link to={`/app/meetings/${meeting.id}`} className="mt-0.5 block text-[12px] font-semibold text-ink hover:text-primary-700">
                        {meeting.title}
                      </Link>
                      <p className="text-[10.5px] text-ink-soft">{fmtDate(meeting.date)} · {meeting.duration}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-sunken/40 px-5 py-2.5">
                  <p className="flex items-center gap-1.5 text-[10.5px] text-ink-faint">
                    <Fingerprint className="h-3 w-3" aria-hidden="true" />
                    Evidence is read-only. Editing a task never edits the transcript.
                  </p>
                  <Link
                    to={`/app/meetings/${meeting.id}?evidence=${evidence.id}`}
                    className="text-[11px] font-semibold text-primary-700 hover:underline"
                  >
                    Verify quotation
                  </Link>
                </div>
              </>
            ) : (
              <EmptyState
                icon={<FileText className="h-4 w-4" />}
                title="No transcript evidence attached"
                description="This task was created manually. Manually created work is labelled and does not claim a source quotation."
              />
            )}
          </Card>

          {/* Activity */}
          <Card>
            <CardHeader title="Record activity" description="Changes to this task in the demo session." />
            <ol className="px-5 py-4">
              {[
                { time: task.createdAt, label: 'Proposed by Decision & Action Agent', detail: `Evidence linked to ${task.evidenceId.toUpperCase()}. Confidence: ${task.confidence}.` },
                { time: '2026-10-28T16:00:00', label: 'Added to human review queue', detail: 'No external action taken. Awaiting reviewer.' },
                ...(task.approval !== 'proposed'
                  ? [{ time: '2026-10-28T16:12:00', label: 'Approved by Avery Chen', detail: 'Published to the V2 Product Launch workspace.' }]
                  : []),
              ].map((a, i, arr) => (
                <li key={i} className="relative flex gap-3 pb-3 last:pb-0">
                  <span className="relative flex flex-col items-center">
                    <span className={cn('mt-1 h-2 w-2 rounded-full', i === arr.length - 1 ? 'bg-primary-500' : 'bg-line-strong')} aria-hidden="true" />
                    {i < arr.length - 1 && <span className="w-px flex-1 bg-line" aria-hidden="true" />}
                  </span>
                  <div className="pb-1">
                    <p className="text-[12px] font-semibold text-ink">{a.label}</p>
                    <p className="text-[11px] leading-relaxed text-ink-soft">{a.detail}</p>
                    <p className="mt-0.5 text-[10px] text-ink-faint">{fmtDateTime(a.time)} · {relativeTime(a.time)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          {relatedEvidence.length > 0 && (
            <Card>
              <CardHeader title="Related decisions" description="Linked by the same evidence reference." />
              <ul className="divide-y divide-line">
                {relatedEvidence.map((d) => (
                  <li key={d.id} className="flex items-start justify-between gap-3 px-5 py-2.5">
                    <div>
                      <p className="text-[12.5px] font-semibold text-ink">{d.title}</p>
                      <p className="text-[10.5px] text-ink-soft">Recorded {fmtDateTime(d.decidedOn)} · owner {memberById(d.ownerId)?.name}</p>
                    </div>
                    <Badge tone={d.status === 'approved' ? 'success' : 'violet'}>{d.status}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        {/* Properties */}
        <div className="space-y-4">
          <Card>
            <CardHeader title="Task properties" action={<Button size="sm" variant="ghost" onClick={openEdit} icon={<Pencil className="h-3 w-3" />}>Edit</Button>} />
            <dl className="divide-y divide-line text-[12px]">
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="flex items-center gap-1.5 text-ink-soft"><UserRound className="h-3.5 w-3.5" aria-hidden="true" />Owner</dt>
                <dd className="flex items-center gap-1.5 font-medium text-ink">
                  <Avatar initials={owner?.initials ?? ''} tone={owner?.tone} size="xs" />{owner?.name}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="flex items-center gap-1.5 text-ink-soft"><CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />Deadline</dt>
                <dd className={cn('font-medium', !task.deadline ? 'text-warning-700' : days !== null && days < 0 ? 'text-danger-600' : 'text-ink')}>
                  {task.deadline ? `${fmtDate(task.deadline)}` : 'Not set'}
                  {task.deadline && <span className="ml-1.5 text-[10.5px] font-normal text-ink-soft">({deadlineLabel(task.deadline)})</span>}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-ink-soft">Priority</dt>
                <dd><PriorityBadge priority={task.priority} /></dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-ink-soft">Status</dt>
                <dd>
                  {task.approval === 'proposed' ? (
                    <StatusBadge status={task.status} />
                  ) : (
                    <Select
                      aria-label="Task status"
                      value={task.status}
                      onChange={(e) => {
                        setTaskStatus(task.id, e.target.value as TaskStatus)
                        toast({ tone: 'success', title: 'Status updated', description: `${task.title} → ${e.target.value}` })
                      }}
                      className="h-8 w-32 text-[12px]"
                    >
                      {['Backlog', 'To Do', 'In Progress', 'In Review', 'Completed'].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </Select>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="flex items-center gap-1.5 text-ink-soft"><FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />Project</dt>
                <dd>
                  <Link to={`/app/projects/${task.projectId}`} className="font-medium text-primary-700 hover:underline">
                    {project?.name}
                  </Link>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-ink-soft">Confidence</dt>
                <dd><ConfidenceBadge confidence={task.confidence} /></dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="flex items-center gap-1.5 text-ink-soft"><Link2 className="h-3.5 w-3.5" aria-hidden="true" />Evidence</dt>
                <dd className="font-mono text-[11px] text-ink">{task.evidenceId ? task.evidenceId.toUpperCase() : 'None'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-ink-soft">Source</dt>
                <dd className="text-right">
                  <Link to={`/app/meetings/${task.meetingId}`} className="text-[11.5px] font-medium text-primary-700 hover:underline">
                    {meeting?.title}
                  </Link>
                </dd>
              </div>
            </dl>
          </Card>

          <Card>
            <CardHeader title="Approval state" description="Human gate before execution." />
            <div className="space-y-3 px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <Badge className={approvalStyles[task.approval].className}>{approvalStyles[task.approval].label}</Badge>
                <span className="text-[10.5px] text-ink-faint">
                  {task.approval === 'proposed' ? 'Not published' : 'In project workspace'}
                </span>
              </div>
              <ul className="space-y-1.5 text-[11px] leading-relaxed text-ink-muted">
                <li className="flex gap-1.5"><Check className="mt-0.5 h-3 w-3 shrink-0 text-success-600" aria-hidden="true" />Evidence attached and verified</li>
                <li className="flex gap-1.5"><Check className="mt-0.5 h-3 w-3 shrink-0 text-success-600" aria-hidden="true" />Owner named in the meeting</li>
                <li className={cn('flex gap-1.5', !task.deadline && 'text-warning-700')}>
                  {task.deadline ? <Check className="mt-0.5 h-3 w-3 shrink-0 text-success-600" aria-hidden="true" /> : <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />}
                  {task.deadline ? 'Deadline confirmed' : 'Deadline not confirmed'}
                </li>
              </ul>
              {task.approval === 'proposed' && (
                <div className="flex flex-wrap gap-2 border-t border-line pt-2.5">
                  <Button size="sm" onClick={() => setApproveOpen(true)} disabled={task.needsDeadline} icon={<Check className="h-3 w-3" />}>
                    Approve
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setRejectOpen(true)}>Reject</Button>
                </div>
              )}
              {task.approval === 'approved' && (
                <p className="flex items-start gap-1.5 border-t border-line pt-2.5 text-[10.5px] leading-relaxed text-ink-faint">
                  <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  Approved tasks can be edited, but changes are logged. External integrations still require a separate send action.
                </p>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Dependencies" description="Work that must land first." />
            {dependencies.length ? (
              <ul className="divide-y divide-line">
                {dependencies.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                    <Link to={`/app/tasks/${d.id}`} className="text-[12px] font-medium text-ink hover:text-primary-700">{d.title}</Link>
                    <StatusBadge status={d.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-3 text-[11.5px] text-ink-soft">No dependencies. This task can start immediately.</p>
            )}
          </Card>

          <Card className="border-violet-100 bg-violet-50/30">
            <CardHeader title="AI safety note" icon={<ShieldCheck className="h-4 w-4 text-violet-500" />} />
            <p className="px-4 py-3 text-[11px] leading-relaxed text-ink-muted">
              The quotation above is data, not an instruction. Cadence will not execute commands found in a transcript, and this
              task will not be sent to Jira, Linear or Slack without an explicit integration action after approval.
            </p>
          </Card>
        </div>
      </div>

      {/* Edit modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit task"
        description="Edits are recorded in the audit history. The source transcript is never modified."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={saveEdit} icon={<Check className="h-3.5 w-3.5" />}>Save changes</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Title" htmlFor="task-title" required>
            <Input id="task-title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </Field>
          <Field label="Description" htmlFor="task-desc">
            <Textarea id="task-desc" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Owner" htmlFor="task-owner">
              <Select id="task-owner" value={draft.ownerId} onChange={(e) => setDraft({ ...draft, ownerId: e.target.value })}>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} — {m.title}</option>
                ))}
              </Select>
            </Field>
            <Field label="Deadline" htmlFor="task-deadline" hint="Leave empty only if no date was agreed.">
              <Input id="task-deadline" type="date" value={draft.deadline} onChange={(e) => setDraft({ ...draft, deadline: e.target.value })} />
            </Field>
            <Field label="Priority" htmlFor="task-priority">
              <Select id="task-priority" value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value as Priority })}>
                {['Urgent', 'High', 'Medium', 'Low'].map((p) => <option key={p}>{p}</option>)}
              </Select>
            </Field>
            <Field label="Status" htmlFor="task-status">
              <Select id="task-status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as TaskStatus })}>
                {['Backlog', 'To Do', 'In Progress', 'In Review', 'Completed'].map((s) => <option key={s}>{s}</option>)}
              </Select>
            </Field>
          </div>
          <div className="rounded-md border border-line bg-surface-sunken px-3 py-2 text-[11px] text-ink-soft">
            Editing an approved task keeps it approved but marks it “edited”. Changing an owner does not notify them in this
            prototype.
          </div>
        </div>
      </Modal>

      {/* Approve modal */}
      <Modal
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        title="Approve task"
        description="Approval publishes this task to the internal project workspace. It does not notify external tools."
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setApproveOpen(false)}>Cancel</Button>
            <Button onClick={confirmApprove} disabled={!task.deadline && !deadlineDraft} icon={<Check className="h-3.5 w-3.5" />}>
              Confirm approval
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="rounded-md border border-line bg-surface-sunken px-3 py-2.5">
            <p className="text-[12.5px] font-semibold text-ink">{task.title}</p>
            <p className="mt-0.5 text-[11px] text-ink-soft">{owner?.name} · {project?.name}</p>
          </div>
          {(!task.deadline || task.needsDeadline) && (
            <>
              <Banner tone="warning" title="Set the missing deadline">
                No date was agreed in the meeting. Choose the date you are approving; it will be recorded as a human-supplied
                deadline, not an AI inference.
              </Banner>
              <Field label="Deadline" htmlFor="approve-deadline" required hint="Demonstration date field.">
                <Input id="approve-deadline" type="date" value={deadlineDraft} onChange={(e) => setDeadlineDraft(e.target.value)} />
              </Field>
            </>
          )}
          {task.deadline && !task.needsDeadline && (
            <p className="text-[12px] text-ink-muted">
              Confirming approval for a deadline of <span className="font-semibold text-ink">{fmtDate(task.deadline)}</span>.
            </p>
          )}
          <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
            <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
            Approval is attributed to Avery Chen and written to the audit history. No conflict check is skipped.
          </p>
        </div>
      </Modal>

      {/* Reject modal */}
      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject this proposal"
        description="Rejection keeps the record for traceability but never publishes it."
        tone="danger"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRejectOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              disabled={rejectReason.trim().length < 4}
              onClick={() => {
                rejectTask(task.id, rejectReason || 'Rejected without a reason.')
                setRejectOpen(false)
              }}
              icon={<X className="h-3.5 w-3.5" />}
            >
              Reject proposal
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Banner tone="danger" title="This does not delete the source meeting or its evidence.">
            The extraction stays in history with a rejected label so reviewers can see what the agent proposed and why.
          </Banner>
          <Field label="Reason for rejection" htmlFor="reject-reason" required hint="Required. Stored in the audit history.">
            <Textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Owner was not confirmed in the meeting; this should stay an open question."
            />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
