import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Copy,
  Download,
  FileWarning,
  GitBranch,
  Quote,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import {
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
} from '../components/ui'
import { decisions, evidenceById, memberById, meetingById, tasks } from '../lib/data'
import { downloadText, fmtDate } from '../lib/utils'
import { useApp } from '../lib/store'
import NotFound from './NotFound'

export default function Summary() {
  const { id } = useParams()
  const meeting = meetingById(id)
  const { toast } = useApp()

  if (!meeting) return <NotFound />

  const meetingTasks = tasks.filter((t) => t.meetingId === meeting.id)
  const meetingDecisions = decisions.filter((d) => d.meetingId === meeting.id)

  const asText = () => {
    const s = meeting.summary
    return [
      meeting.title,
      `${fmtDate(meeting.date)} · ${meeting.duration}`,
      '',
      'EXECUTIVE SUMMARY',
      s.executive,
      '',
      'KEY DISCUSSION POINTS',
      ...s.keyPoints.map((p) => `- ${p}`),
      '',
      'TOPICS',
      s.topics.join(', '),
      '',
      'DECISIONS',
      ...meetingDecisions.map((d) => `- [${d.status}] ${d.title} (owner ${memberById(d.ownerId)?.name})`),
      '',
      'RISKS',
      ...s.risks.map((r) => `- ${r}`),
      '',
      'BLOCKERS',
      ...s.blockers.map((b) => `- ${b}`),
      '',
      'UNRESOLVED QUESTIONS',
      ...s.openQuestions.map((q) => `- ${q}`),
      '',
      'AI-GENERATED DEMONSTRATION SUMMARY — verify against transcript evidence.',
    ].join('\n')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link to={`/app/meetings/${meeting.id}`} className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Transcript
        </Link>
        <span className="text-ink-faint" aria-hidden="true">/</span>
        <span className="text-[12px] font-medium text-ink-muted">AI summary</span>
        <DemoTag label="AI-generated · demonstration" />
      </div>

      <PageHeader
        eyebrow={
          <>
            <Badge tone="violet" icon={<Sparkles className="h-3 w-3" />}>Generated summary</Badge>
            <span className="text-caption text-ink-soft">{fmtDate(meeting.date)} · {meeting.duration} · {meeting.participants.length} participants</span>
          </>
        }
        title={meeting.title}
        description="A structured reading of the conversation. Every decision and task below links back to a transcript quotation — the summary itself is not evidence."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Copy className="h-3.5 w-3.5" />}
              onClick={() => {
                navigator.clipboard?.writeText(asText())
                toast({ tone: 'success', title: 'Summary copied', description: 'Marked as AI-generated in the copied text.' })
              }}
            >
              Copy
            </Button>
            <Button
              variant="secondary"
              icon={<Download className="h-3.5 w-3.5" />}
              onClick={() => {
                downloadText(`${meeting.id}-summary.txt`, asText())
                toast({ tone: 'info', title: 'Summary exported as text' })
              }}
            >
              Export
            </Button>
            <LinkButton to="/app/review" icon={<ArrowRight className="h-3.5 w-3.5" />}>Review actions</LinkButton>
          </>
        }
      />

      {meeting.status === 'Needs review' && (
        <Banner
          tone="warning"
          title="Two items need a human decision before this summary becomes execution"
          action={<LinkButton to="/app/conflicts" size="sm" variant="secondary">Review conflict</LinkButton>}
        >
          The proposed 15 Nov launch date conflicts with the approved 30 Oct decision, and the QA regression task has no deadline
          because none was agreed in the meeting.
        </Banner>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Executive summary"
              description="Three sentences, no invented facts."
              action={<Badge tone="violet">AI generated</Badge>}
            />
            <div className="px-5 py-4">
              <p className="text-[13.5px] leading-relaxed text-ink">{meeting.summary.executive}</p>
              <p className="mt-3 flex items-start gap-1.5 border-t border-line pt-3 text-[10.5px] leading-relaxed text-ink-faint">
                <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                Model output. Statements here are derived from the transcript and should be checked against the evidence panel
                before approval. No summary statement overrides an approved decision.
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader title="Key discussion points" />
            <ul className="divide-y divide-line">
              {meeting.summary.keyPoints.map((p, i) => (
                <li key={p} className="flex gap-2.5 px-5 py-2.5">
                  <span className="mt-0.5 font-mono text-[10px] text-ink-faint">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-[12.5px] leading-relaxed text-ink-muted">{p}</span>
                </li>
              ))}
            </ul>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader title="Risks" icon={<TriangleAlert className="h-3.5 w-3.5 text-warning-600" />} />
              {meeting.summary.risks.length ? (
                <ul className="space-y-2 px-5 py-3">
                  {meeting.summary.risks.map((r) => (
                    <li key={r} className="flex gap-2 text-[12px] leading-relaxed text-ink-muted">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-warning-500" aria-hidden="true" />
                      {r}
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState compact title="No risks identified" description="Nothing in this transcript met the risk criteria." />
              )}
            </Card>
            <Card>
              <CardHeader title="Blockers" icon={<FileWarning className="h-3.5 w-3.5 text-danger-600" />} />
              {meeting.summary.blockers.length ? (
                <ul className="space-y-2 px-5 py-3">
                  {meeting.summary.blockers.map((b) => (
                    <li key={b} className="flex gap-2 text-[12px] leading-relaxed text-ink-muted">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-danger-500" aria-hidden="true" />
                      {b}
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState compact title="No blockers" description="No hard dependencies were stated." />
              )}
            </Card>
          </div>

          <Card>
            <CardHeader
              title="Decisions from this meeting"
              description="Each record carries its own evidence and approval state."
              action={<LinkButton to="/app/intelligence?tab=decisions" size="sm" variant="ghost" iconRight={<ArrowRight className="h-3 w-3" />}>Open decisions</LinkButton>}
            />
            <ul className="divide-y divide-line">
              {meetingDecisions.map((d) => {
                const ev = evidenceById(d.evidenceId)
                const seg = meeting.segments.find((s) => s.id === ev?.segmentId)
                return (
                  <li key={d.id} className="px-5 py-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-[13px] font-semibold leading-snug text-ink">{d.title}</p>
                      <Badge tone={d.status === 'approved' ? 'success' : 'violet'} dot={d.status === 'approved' ? 'bg-success-500' : 'bg-violet-500'}>
                        {d.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">{d.detail}</p>
                    {seg && (
                      <Link
                        to={`/app/meetings/${meeting.id}?evidence=${d.evidenceId}`}
                        className="mt-2 flex gap-2 rounded-md border border-line bg-surface-sunken/60 px-2.5 py-2 text-[11.5px] leading-relaxed text-ink-muted hover:border-primary-200 hover:bg-primary-50/50"
                      >
                        <Quote className="mt-0.5 h-3 w-3 shrink-0 text-ink-faint" aria-hidden="true" />
                        <span>
                          “{seg.text}”
                          <span className="mt-0.5 block text-[10px] text-ink-faint">{seg.speaker} · {seg.start}</span>
                        </span>
                      </Link>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10.5px] text-ink-soft">
                      <span>Owner: {memberById(d.ownerId)?.name}</span>
                      <ConfidenceBadge confidence={d.confidence} />
                    </div>
                  </li>
                )
              })}
              {meetingDecisions.length === 0 && <li><EmptyState compact title="No decisions extracted" description="This meeting produced discussion but no decision." /></li>}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Open questions" description="Explicitly unresolved — not scheduled as work." icon={<CircleHelp className="h-4 w-4 text-ink-soft" />} />
            <ul className="divide-y divide-line">
              {meeting.summary.openQuestions.map((q) => (
                <li key={q} className="flex items-start justify-between gap-3 px-5 py-2.5">
                  <span className="text-[12.5px] leading-relaxed text-ink-muted">{q}</span>
                  <Badge tone="warning">Unresolved</Badge>
                </li>
              ))}
              {meeting.summary.openQuestions.length === 0 && (
                <li><EmptyState compact title="No open questions" description="Every question raised was answered in the meeting." /></li>
              )}
            </ul>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Topics" description="Detected segments" />
            <div className="flex flex-wrap gap-1.5 px-5 py-3">
              {meeting.summary.topics.map((t) => (
                <Link
                  key={t}
                  to={`/app/meetings/${meeting.id}?q=${encodeURIComponent(t)}`}
                  className="rounded-xs border border-line bg-surface-sunken px-2 py-1 text-[11px] font-medium text-ink-muted hover:border-primary-200 hover:bg-primary-50 hover:text-primary-800"
                >
                  {t}
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title={`Extracted tasks (${meetingTasks.length})`} description="Proposed until a human approves." />
            <ul className="divide-y divide-line">
              {meetingTasks.slice(0, 5).map((t) => (
                <li key={t.id} className="px-4 py-2.5">
                  <Link to={`/app/tasks/${t.id}`} className="text-[12px] font-semibold leading-snug text-ink hover:text-primary-700">
                    {t.title}
                  </Link>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-ink-soft">
                    <span>{memberById(t.ownerId)?.name}</span>
                    <span>{t.deadline ? fmtDate(t.deadline) : 'No deadline'}</span>
                    {t.needsDeadline && <Badge tone="warning">Needs date</Badge>}
                  </p>
                </li>
              ))}
              {meetingTasks.length === 0 && <li><EmptyState compact title="No tasks extracted" description="No commitments were made." /></li>}
            </ul>
            <div className="border-t border-line px-4 py-2.5">
              <LinkButton to="/app/review" size="sm" variant="secondary" className="w-full">
                Review all {meetingTasks.length} tasks
              </LinkButton>
            </div>
          </Card>

          <Card>
            <CardHeader title="How this was generated" icon={<GitBranch className="h-4 w-4 text-ink-soft" />} />
            <ul className="space-y-2 px-4 py-3 text-[11.5px] leading-relaxed text-ink-muted">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-500" aria-hidden="true" /> 24 transcript segments analyzed</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-500" aria-hidden="true" /> 6 speakers matched to directory</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-500" aria-hidden="true" /> Compared against 42 decisions in memory</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-500" aria-hidden="true" /> 1 conflicting approved decision flagged</li>
              <li className="flex gap-2"><TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-500" aria-hidden="true" /> 1 deadline intentionally left blank</li>
            </ul>
            <div className="border-t border-line px-4 py-2.5">
              <Link to="/app/agents" className="flex items-center justify-between text-[11.5px] font-semibold text-primary-700 hover:underline">
                View agent responsibilities
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
