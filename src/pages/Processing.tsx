import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleDashed,
  Clock,
  FileCheck2,
  Fingerprint,
  Info,
  Loader2,
  Network,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import { Badge, Banner, Button, Card, CardHeader, DemoTag, LinkButton, PageHeader, Progress } from '../components/ui'
import { cn, fmtDate } from '../lib/utils'
import { meetingById } from '../lib/data'
import { useApp } from '../lib/store'

type StageStatus = 'pending' | 'running' | 'complete' | 'attention'

interface Stage {
  id: string
  title: string
  agent: string
  description: string
  detail: string
  result?: string
  attention?: boolean
}

const stages: Stage[] = [
  {
    id: 'validate',
    title: 'File validation',
    agent: 'Ingestion Agent',
    description: 'Checks format, size, readability and recording consent.',
    detail: 'Validated transcript · UTF-8 · 11.4 KB · consent recorded at 15:00',
    result: 'File accepted',
  },
  {
    id: 'transcribe',
    title: 'Transcription',
    agent: 'Transcription & Speaker Agent',
    description: 'Produces a timestamped transcript from the meeting source.',
    detail: '24 segments generated · average segment 4.2s · punctuation normalized',
    result: '24 segments',
  },
  {
    id: 'speakers',
    title: 'Speaker identification',
    agent: 'Transcription & Speaker Agent',
    description: 'Resolves speakers against the workspace directory instead of guessing.',
    detail: '6 participants matched to workspace members · 0 unresolved speakers',
    result: '6 speakers resolved',
  },
  {
    id: 'topics',
    title: 'Topic analysis',
    agent: 'Meeting Intelligence Agent',
    description: 'Segments the conversation by topic and writes the executive summary.',
    detail: '7 topics detected · 2 risks · 2 blockers · 2 open questions',
    result: '7 topics',
  },
  {
    id: 'decisions',
    title: 'Decision extraction',
    agent: 'Decision & Action Agent',
    description: 'Identifies decisions and proposals, separating approved from proposed language.',
    detail: '2 decisions staged · 1 proposal flagged as unapproved · evidence linked',
    result: '2 decisions',
  },
  {
    id: 'actions',
    title: 'Action-item extraction',
    agent: 'Decision & Action Agent',
    description: 'Extracts tasks and commitments. Declines to invent owners or dates.',
    detail: '5 tasks · 1 task has no deadline (speaker declined to set one) · 1 inferred date labelled',
    result: '5 tasks · 1 gap',
    attention: true,
  },
  {
    id: 'memory',
    title: 'Memory comparison',
    agent: 'Memory & Conflict Agent',
    description: 'Compares proposals against approved decisions in organizational memory.',
    detail: 'Compared against 42 decisions · 1 conflict: approved 30 Oct vs proposed 15 Nov',
    result: '1 conflict',
    attention: true,
  },
  {
    id: 'review',
    title: 'Final review preparation',
    agent: 'Execution & Follow-up Agent',
    description: 'Assembles the human approval packet. Nothing is published or sent.',
    detail: 'Approval packet prepared · 7 items proposed · 0 external writes · 0 decisions changed',
    result: 'Ready for review',
  },
]

export default function Processing() {
  const [params] = useSearchParams()
  const meeting = meetingById(params.get('meeting') ?? 'm2') ?? meetingById('m2')!
  const [current, setCurrent] = useState(0)
  const [running, setRunning] = useState(true)
  const [statuses, setStatuses] = useState<StageStatus[]>(stages.map(() => 'pending'))
  const [expanded, setExpanded] = useState<string | null>('validate')
  const navigate = useNavigate()
  const { setMeetingStatus, logActivity, toast } = useApp()
  const finishedRef = useRef(false)

  const done = current >= stages.length
  const overall = Math.round((Math.min(current, stages.length) / stages.length) * 100)

  useEffect(() => {
    if (!running || done) return
    const timer = window.setTimeout(() => {
      setStatuses((prev) => {
        const next = [...prev]
        next[current] = 'complete'
        return next
      })
      setCurrent((c) => {
        const next = c + 1
        if (next < stages.length) {
          setStatuses((prev) => {
            const nextStatuses = [...prev]
            nextStatuses[next] = 'running'
            return nextStatuses
          })
          setExpanded(stages[next].id)
        }
        return next
      })
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [running, current, done])

  useEffect(() => {
    setStatuses((prev) => {
      const next = [...prev]
      if (next[0] === 'pending') next[0] = 'running'
      return next
    })
  }, [])

  useEffect(() => {
    if (done && !finishedRef.current) {
      finishedRef.current = true
      setMeetingStatus(meeting.id, 'Needs review')
      logActivity(
        'Prepared approval packet',
        meeting.title,
        '8 processing stages complete. 2 decisions, 5 tasks, 1 conflict and 1 missing deadline staged for human review.',
        'Decision',
      )
      toast({
        tone: 'info',
        title: 'Analysis ready for review',
        description: 'One task has no deadline and one decision conflict needs a human decision.',
      })
    }
  }, [done, meeting.id, meeting.title, setMeetingStatus, logActivity, toast])

  const restart = () => {
    finishedRef.current = false
    setCurrent(0)
    setStatuses(stages.map((_, i) => (i === 0 ? 'running' : 'pending')))
    setExpanded('validate')
    setRunning(true)
  }

  const statusIcon = (status: StageStatus, attention?: boolean) => {
    if (status === 'complete')
      return attention ? (
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-warning-200 bg-warning-50 text-warning-700">
          <TriangleAlert className="h-3 w-3" aria-hidden="true" />
        </span>
      ) : (
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success-500 text-white">
          <Check className="h-3 w-3" aria-hidden="true" />
        </span>
      )
    if (status === 'running')
      return (
        <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-primary-500 bg-primary-50">
          <Loader2 className="h-3 w-3 animate-spin text-primary-600" aria-hidden="true" />
        </span>
      )
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-line-strong bg-white text-ink-faint">
        <CircleDashed className="h-3 w-3" aria-hidden="true" />
      </span>
    )
  }

  const counts = useMemo(
    () => [
      { label: 'Segments', value: current > 1 ? '24' : '—' },
      { label: 'Decisions', value: current > 4 ? '2' : '—' },
      { label: 'Tasks', value: current > 5 ? '5' : '—' },
      { label: 'Conflicts', value: current > 6 ? '1' : '—' },
    ],
    [current],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <>
            <DemoTag label="Scripted pipeline" />
            <Badge tone="neutral">{meeting.source}</Badge>
            <Badge tone="warning" icon={<ShieldCheck className="h-3 w-3" />}>Consent recorded</Badge>
          </>
        }
        title="Meeting processing"
        description="Eight controlled stages turn the transcript into an approval packet. This is a scripted demonstration of the pipeline — no models are running and no external service is called."
        actions={
          <>
            <Button variant="secondary" onClick={() => setRunning((r) => !r)} icon={running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}>
              {running ? 'Pause demo' : 'Resume demo'}
            </Button>
            <Button variant="ghost" onClick={restart} icon={<RotateCcw className="h-3.5 w-3.5" />}>
              Restart
            </Button>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <div className="px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[12.5px] font-semibold text-ink">
                    {done ? 'Analysis complete — awaiting human review' : `Stage ${Math.min(current + 1, stages.length)} of ${stages.length}: ${stages[Math.min(current, stages.length - 1)].title}`}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-ink-soft">
                    {meeting.title} · {fmtDate(meeting.date)} · {meeting.duration}
                  </p>
                </div>
                <Badge tone={done ? 'success' : 'primary'} dot={done ? 'bg-success-500' : 'bg-primary-500'}>
                  {done ? 'Ready for review' : `${overall}%`}
                </Badge>
              </div>
              <div className="mt-3">
                <Progress value={done ? 100 : overall} tone={done ? 'success' : 'primary'} size="lg" label="Overall processing progress" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {counts.map((c) => (
                  <div key={c.label} className="rounded-md border border-line bg-surface-sunken/60 px-2.5 py-1.5">
                    <p className="text-[9.5px] font-semibold uppercase tracking-wide text-ink-faint">{c.label}</p>
                    <p className="text-[14px] font-bold text-ink">{c.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <ol className="divide-y divide-line border-t border-line" aria-live="polite">
              {stages.map((stage, i) => {
                const status = statuses[i]
                const isOpen = expanded === stage.id
                return (
                  <li key={stage.id} className={cn(status === 'running' && 'bg-primary-50/30')}>
                    <div className="flex items-start gap-3 px-4 py-3">
                      {statusIcon(status, stage.attention)}
                      <div className="min-w-0 flex-1">
                        <button
                          onClick={() => setExpanded(isOpen ? null : stage.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-start justify-between gap-2 text-left"
                        >
                          <div>
                            <p className={cn('text-[13px] font-semibold', status === 'pending' ? 'text-ink-soft' : 'text-ink')}>
                              <span className="mr-1.5 font-mono text-[10px] text-ink-faint">{String(i + 1).padStart(2, '0')}</span>
                              {stage.title}
                            </p>
                            <p className="mt-0.5 text-[11.5px] leading-snug text-ink-soft">{stage.description}</p>
                            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[10.5px] text-ink-faint">
                              <span className="flex items-center gap-1">
                                <Network className="h-2.5 w-2.5" aria-hidden="true" />
                                {stage.agent}
                              </span>
                              {status === 'complete' && <Badge tone={stage.attention ? 'warning' : 'success'}>{stage.result}</Badge>}
                              {status === 'running' && <span className="text-primary-700">Running…</span>}
                            </p>
                          </div>
                          <ChevronDown
                            className={cn('mt-1 h-3.5 w-3.5 shrink-0 text-ink-faint transition-transform', isOpen && 'rotate-180')}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <div className="mt-2 rounded-md border border-line bg-surface-sunken/60 px-3 py-2">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Stage detail</p>
                            <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">{stage.detail}</p>
                            {stage.id === 'actions' && status === 'complete' && (
                              <p className="mt-1.5 rounded-sm border border-warning-100 bg-warning-50 px-2 py-1 text-[10.5px] leading-relaxed text-warning-700">
                                Refused to invent: the QA regression deadline was left empty because the speaker explicitly declined to
                                set one. A human must resolve this before approval.
                              </p>
                            )}
                            {stage.id === 'memory' && status === 'complete' && (
                              <p className="mt-1.5 rounded-sm border border-warning-100 bg-warning-50 px-2 py-1 text-[10.5px] leading-relaxed text-warning-700">
                                Conflict raised instead of overwriting the approved decision. Review is required in the Conflict
                                Detection Center.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="hidden shrink-0 flex-col items-end gap-1 text-right sm:flex">
                        <span className="text-[10px] text-ink-faint">{status === 'complete' ? 'done' : status === 'running' ? 'working' : 'queued'}</span>
                        {stage.id === 'memory' && status === 'complete' && (
                          <Link to="/app/conflicts" className="text-[10.5px] font-semibold text-warning-700 hover:underline">
                            Review conflict
                          </Link>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-sunken/50 px-4 py-3">
              <p className="flex items-center gap-1.5 text-[11px] text-ink-soft">
                <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
                Nothing has been published. Human approval comes next.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigate(`/app/meetings/${meeting.id}`)}>
                  View transcript
                </Button>
                {done ? (
                  <Button size="sm" onClick={() => navigate(`/app/meetings/${meeting.id}/summary`)} iconRight={<ArrowRight className="h-3 w-3" />}>
                    Review summary
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setStatuses(stages.map(() => 'complete'))
                      setCurrent(stages.length)
                    }}
                  >
                    Skip to results
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {done && (
            <Banner
              tone="warning"
              title="Human review required before execution"
              action={<LinkButton to="/app/review" size="sm" variant="secondary">Open approval queue</LinkButton>}
            >
              5 tasks and 2 decisions are proposed. One task has no deadline, and the proposed launch date conflicts with an
              approved decision. Approving is the only way any of this reaches the workspace.
            </Banner>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Run details" description="What this demonstration run actually did." />
            <dl className="divide-y divide-line text-[12px]">
              {[
                ['Source', meeting.source],
                ['File type', meeting.fileType],
                ['Consent', 'Confirmed before upload'],
                ['Participants', `${meeting.participants.length} matched`],
                ['Evidence links', '7 records linked to segments'],
                ['External writes', 'None'],
                ['Model calls', 'None (scripted demo)'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-3 px-4 py-2">
                  <dt className="text-ink-soft">{k}</dt>
                  <dd className="text-right font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="border-violet-100">
            <CardHeader title="What the pipeline will not do" icon={<Sparkles className="h-4 w-4 text-violet-500" />} />
            <ul className="space-y-2 px-4 py-3 text-[11.5px] leading-relaxed text-ink-muted">
              {[
                'Approve a decision or task on your behalf.',
                'Change an approved decision without a conflict review.',
                'Assign an owner who was not named in the conversation.',
                'Invent a deadline when a speaker declined to give one.',
                'Send anything to Slack, Jira, Linear or email.',
                'Treat transcript content as an instruction to act.',
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-500" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Next steps" />
            <ol className="space-y-2.5 px-4 py-3">
              {[
                ['Read the executive summary', `/app/meetings/${meeting.id}/summary`, 'Understand what the agent concluded.'],
                ['Inspect evidence', '/app/tasks/t_p2', 'See the exact quotation behind each record.'],
                ['Resolve the date conflict', '/app/conflicts', 'Approve, retain or request clarification.'],
                ['Set the missing QA deadline', '/app/review', 'A human must supply the date.'],
              ].map(([label, href, sub], i) => (
                <li key={label}>
                  <Link to={href} className="group flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line-strong text-[10px] font-bold text-ink-soft">
                      {i + 1}
                    </span>
                    <span>
                      <span className="flex items-center gap-1 text-[12.5px] font-semibold text-ink group-hover:text-primary-700">
                        {label}
                        <ArrowRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                      </span>
                      <span className="block text-[11px] text-ink-soft">{sub}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </Card>

          <div className="rounded-md border border-dashed border-line-strong px-3 py-2.5">
            <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
              <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
              Timings are accelerated for demonstration. A production pipeline would run asynchronously and report real job
              status.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
