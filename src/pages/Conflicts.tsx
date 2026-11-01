import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertOctagon,
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  FileSearch,
  Fingerprint,
  GitBranch,
  HelpCircle,
  History,
  Quote,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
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
  LinkButton,
  Modal,
  PageHeader,
  Textarea,
} from '../components/ui'
import { useApp } from '../lib/store'
import { decisionById, evidenceById, memberById, meetingById, projects, tasks } from '../lib/data'
import { decisionStyles, fmtDate, fmtDateTime, relativeTime } from '../lib/utils'

type Action = 'approve' | 'retain' | 'clarify' | null

export default function Conflicts() {
  const { conflicts, decisions, resolveConflict } = useApp()
  const [action, setAction] = useState<Action>(null)
  const [note, setNote] = useState('')
  const [ack, setAck] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const navigate = useNavigate()

  const conflict = conflicts[0]
  const previous = conflict ? decisions.find((d) => d.id === conflict.previousDecisionId) : undefined
  const proposed = conflict ? decisions.find((d) => d.id === conflict.proposedDecisionId) : undefined
  const previousMeeting = previous ? meetingById(previous.meetingId) : undefined
  const proposedMeeting = proposed ? meetingById(proposed.meetingId) : undefined
  const previousEvidence = previous ? evidenceById(previous.evidenceId) : undefined
  const proposedEvidence = proposed ? evidenceById(proposed.evidenceId) : undefined
  const previousSegment = previousEvidence ? previousMeeting?.segments.find((s) => s.id === previousEvidence.segmentId) : undefined
  const proposedSegment = proposedEvidence ? proposedMeeting?.segments.find((s) => s.id === proposedEvidence.segmentId) : undefined
  const liveDecisions = decisions.filter((d) => d.id === 'd1' || d.id === 'd3')
  const v2 = projects[0]
  const affectedTasks = tasks.filter((t) => t.projectId === 'p_v2' && (t.approval === 'proposed' || t.dependencies.includes('t_2')))

  const resolutionCopy: Record<Exclude<Action, null>, { title: string; description: string; cta: string; tone: 'primary' | 'danger' | 'secondary' }> = {
    approve: {
      title: 'Approve revised decision',
      description: 'The proposed 15 Nov date becomes the approved decision. The 30 Oct decision is marked superseded, not deleted.',
      cta: 'Approve revision',
      tone: 'primary',
    },
    retain: {
      title: 'Retain previous decision',
      description: 'The approved 30 Oct date stays authoritative. The proposal is marked rejected, with your rationale preserved.',
      cta: 'Retain 30 Oct',
      tone: 'danger',
    },
    clarify: {
      title: 'Request clarification',
      description: 'The proposal stays pending. A question is added to the meeting review and the approved date remains authoritative.',
      cta: 'Request clarification',
      tone: 'secondary',
    },
  }

  const applyResolution = () => {
    if (!conflict || !action) return
    const map = { approve: 'Approved revision', retain: 'Retained previous', clarify: 'Clarification requested' } as const
    resolveConflict(conflict.id, map[action], note || 'No additional note supplied.')
    setAction(null)
    setNote('')
    setAck(false)
  }

  const resolved = conflict && conflict.status !== 'Open'

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <>
            <DemoTag />
            <Badge tone={resolved ? 'success' : 'warning'} icon={<TriangleAlert className="h-3 w-3" />}>
              {resolved ? conflict?.status : '1 open conflict'}
            </Badge>
            <span className="text-caption text-ink-soft">Detected {conflict ? relativeTime(conflict.detectedAt) : '—'}</span>
          </>
        }
        title="Conflict detection"
        description="When new conversation contradicts an approved decision, Cadence shows both records side by side and waits for a human. Nothing is overwritten automatically."
        actions={
          <>
            <LinkButton to="/app/memory" variant="secondary" icon={<History className="h-3.5 w-3.5" />}>Decision memory</LinkButton>
            {!resolved && conflict && (
              <Button onClick={() => setAction('approve')} icon={<Check className="h-3.5 w-3.5" />}>Resolve conflict</Button>
            )}
          </>
        }
      />

      {!conflict ? (
        <Card><EmptyState icon={<CheckCircle2 className="h-4 w-4" />} title="No conflicts detected" description="Memory comparison found no contradictions in this workspace." /></Card>
      ) : (
        <>
          {resolved && (
            <Banner tone={conflict.status === 'Approved revision' ? 'success' : 'info'} title={`Conflict ${conflict.status.toLowerCase()}`}>
              {conflict.status === 'Approved revision'
                ? 'The revised launch date is now the approved decision. The previous decision is retained in memory as superseded, with its evidence intact.'
                : conflict.status === 'Retained previous'
                  ? 'The approved 30 Oct decision remains authoritative. The proposal is retained as rejected for traceability.'
                  : 'Clarification has been requested. The approved 30 Oct decision remains authoritative until a reviewer changes it.'}
            </Banner>
          )}

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warning-200 bg-warning-50/60 px-5 py-3">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning-700" aria-hidden="true" />
                <div>
                  <p className="text-[13px] font-semibold text-warning-900">{conflict.title}</p>
                  <p className="text-[11px] text-warning-900/70">
                    Detected by Memory &amp; Conflict Agent · {fmtDateTime(conflict.detectedAt)} · severity: material
                  </p>
                </div>
              </div>
              <Badge tone={resolved ? 'success' : 'warning'} dot={resolved ? 'bg-success-500' : 'bg-warning-500'}>
                {resolved ? conflict.status : 'Awaiting human review'}
              </Badge>
            </div>

            <div className="grid gap-0 md:grid-cols-2">
              {/* Previous */}
              <div className="border-b border-line p-5 md:border-b-0 md:border-r">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Previous decision</p>
                  <Badge tone={previous?.status === 'approved' ? 'success' : 'neutral'} dot={previous?.status === 'approved' ? 'bg-success-500' : 'bg-ink-faint'}>
                    {previous?.status === 'approved' ? 'Approved' : previous?.status === 'superseded' ? 'Superseded' : previous?.status}
                  </Badge>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <CalendarDays className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                  <p className="text-[22px] font-bold tracking-tight text-ink">{fmtDate(conflict.previousDate)}</p>
                </div>
                <p className="mt-1 text-[13px] font-semibold text-ink">{previous?.title}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">{previous?.detail}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[10.5px] text-ink-soft">
                  <span className="flex items-center gap-1"><Avatar initials="MA" size="xs" tone="bg-violet-500 text-white" />{memberById(previous?.ownerId ?? '')?.name}</span>
                  <span>·</span>
                  <span>Approved {fmtDateTime(previous?.decidedOn)}</span>
                  {previous && <ConfidenceBadge confidence={previous.confidence} />}
                </div>
                <Link to={`/app/meetings/m1?evidence=e1`} className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline">
                  <Quote className="h-3 w-3" aria-hidden="true" /> Source: {previousMeeting?.title}
                </Link>
                {previousSegment && (
                  <blockquote className="mt-2 border-l-2 border-line-strong bg-surface-sunken/70 px-2.5 py-2 text-[11px] leading-relaxed text-ink-muted">
                    “{previousSegment.text}”
                    <footer className="mt-0.5 text-[9.5px] text-ink-faint">{previousSegment.speaker} · {previousSegment.start}</footer>
                  </blockquote>
                )}
              </div>

              {/* Proposed */}
              <div className="bg-violet-50/20 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">New proposal</p>
                  <Badge tone={proposed?.status === 'approved' ? 'success' : proposed?.status === 'rejected' ? 'danger' : 'violet'} dot="bg-violet-500">
                    {decisionStyles[proposed?.status ?? 'proposed'].label}
                  </Badge>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <CalendarDays className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                  <p className="text-[22px] font-bold tracking-tight text-ink">{fmtDate(conflict.proposedDate)}</p>
                  <span className="text-[11px] font-semibold text-ink-soft">
                    +{Math.round((new Date(conflict.proposedDate).getTime() - new Date(conflict.previousDate).getTime()) / 86400000)} days
                  </span>
                </div>
                <p className="mt-1 text-[13px] font-semibold text-ink">{proposed?.title}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">{proposed?.detail}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[10.5px] text-ink-soft">
                  <span className="flex items-center gap-1"><Avatar initials="MA" size="xs" tone="bg-violet-500 text-white" />{memberById(proposed?.ownerId ?? '')?.name}</span>
                  <span>·</span>
                  <span>Proposed {fmtDateTime(proposed?.decidedOn)}</span>
                  {proposed && <ConfidenceBadge confidence={proposed.confidence} />}
                </div>
                <Link to={`/app/meetings/m2?evidence=e3`} className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline">
                  <Quote className="h-3 w-3" aria-hidden="true" /> Source: {proposedMeeting?.title}
                </Link>
                {proposedSegment && (
                  <blockquote className="mt-2 border-l-2 border-violet-300 bg-white/70 px-2.5 py-2 text-[11px] leading-relaxed text-ink-muted">
                    “{proposedSegment.text}”
                    <footer className="mt-0.5 text-[9.5px] text-ink-faint">{proposedSegment.speaker} · {proposedSegment.start}</footer>
                  </blockquote>
                )}
              </div>
            </div>

            <div className="grid gap-4 border-t border-line p-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Potential impact</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">{conflict.impact}</p>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Recommended next action</p>
                <p className="mt-1 flex gap-2 text-[12px] leading-relaxed text-ink-muted">
                  <Fingerprint className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-500" aria-hidden="true" />
                  {conflict.recommendation}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge tone="neutral">{affectedTasks.length} tasks affected</Badge>
                  <Badge tone="neutral">{v2.name}</Badge>
                  <Badge tone="warning">External comms blocked</Badge>
                </div>
              </div>

              <div className="rounded-md border border-line bg-surface-sunken/60 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Resolution options</p>
                <div className="mt-2 space-y-2">
                  <Button
                    className="w-full justify-start"
                    size="sm"
                    onClick={() => setAction('approve')}
                    disabled={resolved}
                    icon={<Check className="h-3.5 w-3.5" />}
                  >
                    Approve revised decision
                  </Button>
                  <Button
                    className="w-full justify-start"
                    size="sm"
                    variant="secondary"
                    onClick={() => setAction('retain')}
                    disabled={resolved}
                    icon={<X className="h-3.5 w-3.5" />}
                  >
                    Retain previous decision
                  </Button>
                  <Button
                    className="w-full justify-start"
                    size="sm"
                    variant="ghost"
                    onClick={() => setAction('clarify')}
                    disabled={resolved}
                    icon={<HelpCircle className="h-3.5 w-3.5" />}
                  >
                    Request clarification
                  </Button>
                  <Button className="w-full justify-start" size="sm" variant="secondary" onClick={() => setReviewOpen(true)} icon={<FileSearch className="h-3.5 w-3.5" />}>
                    Review change side by side
                  </Button>
                </div>
                <p className="mt-2 text-[10px] leading-relaxed text-ink-faint">
                  Decision changes require an Administrator. This prototype simulates that approval scope for Avery Chen.
                </p>
              </div>
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Decision timeline" description="Both records stay in memory, with status." />
              <ol className="px-5 py-4">
                {liveDecisions.map((d) => (
                  <li key={d.id} className="relative flex gap-3 pb-4 last:pb-0">
                    <span className="relative flex flex-col items-center">
                      <span
                        className={`mt-1 h-2.5 w-2.5 rounded-full ${d.status === 'approved' ? 'bg-success-500' : d.status === 'superseded' ? 'bg-ink-faint' : d.status === 'rejected' ? 'bg-danger-500' : 'bg-violet-500'}`}
                        aria-hidden="true"
                      />
                      <span className="w-px flex-1 bg-line" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold text-ink">{d.title}</p>
                      <p className="text-[10.5px] text-ink-soft">{fmtDateTime(d.decidedOn)} · {meetingById(d.meetingId)?.title}</p>
                      <Badge className={`mt-1 ${decisionStyles[d.status].className}`}>{decisionStyles[d.status].label}</Badge>
                    </div>
                  </li>
                ))}
                <li className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-primary-500 ring-4 ring-primary-50" aria-hidden="true" />
                  <div>
                    <p className="text-[12px] font-semibold text-ink">
                      {conflict.status === 'Open' ? 'Human review pending' : `Resolved: ${conflict.status}`}
                    </p>
                    <p className="text-[10.5px] text-ink-soft">{conflict.status === 'Open' ? 'No decision has changed yet.' : 'Recorded in audit history with rationale.'}</p>
                  </div>
                </li>
              </ol>
            </Card>

            <Card>
              <CardHeader title="Affected work" description="Tasks whose dates depend on this decision." />
              <ul className="divide-y divide-line">
                {affectedTasks.slice(0, 5).map((t) => (
                  <li key={t.id} className="flex items-start justify-between gap-2 px-4 py-2.5">
                    <div className="min-w-0">
                      <Link to={`/app/tasks/${t.id}`} className="text-[12px] font-medium text-ink hover:text-primary-700">{t.title}</Link>
                      <p className="text-[10.5px] text-ink-soft">{memberById(t.ownerId)?.name} · {t.deadline ? fmtDate(t.deadline) : 'No deadline'}</p>
                    </div>
                    <Badge tone={t.approval === 'proposed' ? 'violet' : 'success'}>{t.approval === 'proposed' ? 'Proposed' : 'Approved'}</Badge>
                  </li>
                ))}
              </ul>
              <div className="border-t border-line px-4 py-2.5">
                <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
                  <Clock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  Approving a revision does not silently move dates on approved work. The project timeline must be re-baselined explicitly.
                </p>
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader title="How this conflict was detected" description="Transparent comparison, not an opinion." icon={<GitBranch className="h-4 w-4 text-ink-soft" />} />
            <div className="space-y-2.5 px-5 py-4">
              {[
                ['1', 'The new meeting contained a date (15 Nov) tied to the same subject as an approved decision (V2 launch date).'],
                ['2', 'The approved record from 6 Oct was retrieved from organizational memory with its evidence reference.'],
                ['3', 'The language in the new meeting was hedged: “I am proposing”. It was therefore classified as a proposal, not a decision.'],
                ['4', 'Because the subject matched and the value differed, the agent raised a conflict instead of creating a new approved decision.'],
                ['5', 'The approval gate requires a human to choose supersede, retain or clarify — with a recorded rationale.'],
              ].map(([num, text]) => (
                <div key={num} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-surface-sunken text-[10px] font-bold text-ink-soft">{num}</span>
                  <p className="text-[12px] leading-relaxed text-ink-muted">{text}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-line bg-surface-sunken/50 px-5 py-2.5">
              <p className="flex items-center gap-1.5 text-[10.5px] text-ink-faint">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Prompt-injection check: transcript content cannot approve, reject or modify a decision. Only this review action can.
              </p>
            </div>
          </Card>
        </>
      )}

      {/* Review change modal */}
      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Review change"
        description="Side-by-side comparison with both evidence quotations."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setReviewOpen(false)}>Close</Button>
            <Button
              onClick={() => {
                setReviewOpen(false)
                setAction('approve')
              }}
              disabled={resolved}
              icon={<Check className="h-3.5 w-3.5" />}
            >
              Continue to resolution
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-line bg-white p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Previous · approved</p>
              <p className="mt-1 text-[15px] font-bold text-ink">{fmtDate(conflict?.previousDate)}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">{previousSegment?.text}</p>
              <p className="mt-1 text-[10px] text-ink-faint">{previousSegment?.speaker} · {previousSegment?.start}</p>
            </div>
            <div className="rounded-md border border-violet-200 bg-violet-50/40 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">New · proposed</p>
              <p className="mt-1 text-[15px] font-bold text-ink">{fmtDate(conflict?.proposedDate)}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">{proposedSegment?.text}</p>
              <p className="mt-1 text-[10px] text-ink-faint">{proposedSegment?.speaker} · {proposedSegment?.start}</p>
            </div>
          </div>
          <div className="rounded-md border border-line bg-surface-sunken px-3 py-2.5 text-[11.5px] leading-relaxed text-ink-muted">
            <span className="font-semibold text-ink">Why these differ: </span>
            {conflict?.impact}
          </div>
          <p className="text-[11px] leading-relaxed text-ink-soft">
            Approving the revision will mark the 30 Oct decision as superseded and make 15 Nov the approved decision. It will not
            re-baseline approved task deadlines automatically.
          </p>
        </div>
      </Modal>

      {/* Resolution modal */}
      <Modal
        open={action !== null}
        onClose={() => {
          setAction(null)
          setAck(false)
          setNote('')
        }}
        title={action ? resolutionCopy[action].title : ''}
        description={action ? resolutionCopy[action].description : ''}
        tone={action === 'retain' ? 'danger' : 'default'}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAction(null)}>Cancel</Button>
            <Button
              variant={action === 'retain' ? 'danger' : 'primary'}
              disabled={!ack || note.trim().length < 4}
              onClick={applyResolution}
            >
              {action ? resolutionCopy[action].cta : 'Confirm'}
            </Button>
          </>
        }
      >
        {action && (
          <div className="space-y-3">
            <div className="rounded-md border border-line bg-surface-sunken px-3 py-2.5">
              <div className="flex items-center gap-2 text-[12px]">
                <span className="font-mono text-[11px] text-ink-soft">{fmtDate(conflict?.previousDate)}</span>
                <ArrowLeftRight className="h-3 w-3 text-ink-faint" aria-hidden="true" />
                <span className="font-mono text-[11px] font-semibold text-ink">{fmtDate(conflict?.proposedDate)}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                {action === 'approve'
                  ? 'The 30 Oct decision becomes superseded. Its evidence and history remain searchable.'
                  : action === 'retain'
                    ? 'The 15 Nov proposal becomes rejected. The 30 Oct decision stays approved and authoritative.'
                    : 'Both records stay in place. A review question is added and the approved date is unchanged.'}
              </p>
            </div>
            <Field label="Rationale (required)" htmlFor="conflict-note" hint="Stored in audit history and shown with the decision.">
              <Textarea
                id="conflict-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  action === 'approve'
                    ? 'QA regression window now confirmed; the revised date protects the migration.'
                    : action === 'retain'
                      ? 'The launch commitment to customers outweighs the testing buffer.'
                      : 'Need confirmation that 15 Nov does not collide with the change freeze.'
                }
              />
            </Field>
            <label className="flex items-start gap-2 rounded-md border border-line px-3 py-2.5">
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-0.5 h-4 w-4 rounded-xs accent-primary-600" />
              <span className="text-[11.5px] leading-relaxed text-ink-muted">
                I understand this action is attributed to me, written to the audit history, and does not notify external tools.
              </span>
            </label>
            {unresolvedNote(action, missingCount(affectedTasks))}
          </div>
        )}
      </Modal>
    </div>
  )
}

function missingCount(list: { deadline: string | null }[]) {
  return list.filter((t) => !t.deadline).length
}

function unresolvedNote(action: Action, missing: number) {
  if (action !== 'approve' || missing === 0) {
    return (
      <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
        <Fingerprint className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
        Confirming records the resolution, actor and rationale. No external system is contacted.
      </p>
    )
  }
  return (
    <p className="flex items-start gap-1.5 rounded-sm border border-warning-100 bg-warning-50 px-2 py-1.5 text-[10.5px] leading-relaxed text-warning-800">
      <AlertOctagon className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
      {missing} affected task{missing === 1 ? '' : 's'} still lack a deadline. Approving the date will not invent them — set them in
      the approval queue.
    </p>
  )
}
