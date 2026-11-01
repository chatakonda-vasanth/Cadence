import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock,
  Copy,
  Download,
  FileText,
  Fingerprint,
  Highlighter,
  ListChecks,
  Search,
  Sparkles,
  TriangleAlert,
  Users,
} from 'lucide-react'
import {
  Avatar,
  AvatarGroup,
  Badge,
  Banner,
  Button,
  Card,
  CardHeader,
  ConfidenceBadge,
  DemoTag,
  EmptyState,
  LinkButton,
  SearchInput,
  Tabs,
} from '../components/ui'
import { decisions, evidence, evidenceById, memberById, meetingById, tasks } from '../lib/data'
import { cn, downloadText, fmtDate } from '../lib/utils'
import { useApp } from '../lib/store'
import NotFound from './NotFound'

const speakerTone = (name: string) => {
  const map: Record<string, string> = {
    'Marcus Alvi': 'bg-violet-500 text-white',
    'Avery Chen': 'bg-primary-600 text-white',
    'Dana Whitfield': 'bg-navy-700 text-white',
    'Sana Kapoor': 'bg-cyan-500 text-navy-900',
    'Ravi Menon': 'bg-emerald-500 text-white',
    'Lena Ortiz': 'bg-rose-500 text-white',
    'Jonas Berg': 'bg-amber-500 text-navy-900',
  }
  return map[name] ?? 'bg-slate-500 text-white'
}

export default function Transcript() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const meeting = meetingById(id)
  const { setTaskStatus, tasks: allTasks } = useApp()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [activeEvidence, setActiveEvidence] = useState<string | null>(params.get('evidence'))
  const [showTopics, setShowTopics] = useState(true)
  const segmentRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const meetingEvidence = useMemo(() => evidence.filter((e) => e.meetingId === id), [id])
  const meetingTasks = useMemo(() => allTasks.filter((t) => t.meetingId === id), [allTasks, id])
  const meetingDecisions = useMemo(() => decisions.filter((d) => d.meetingId === id), [id])
  const highlightedSegments = useMemo(() => {
    return meetingEvidence.map((e) => e.segmentId)
  }, [meetingEvidence])

  useEffect(() => {
    if (!activeEvidence) return
    const ev = evidenceById(activeEvidence)
    if (!ev) return
    const el = segmentRefs.current[ev.segmentId]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [activeEvidence])

  if (!meeting) return <NotFound />

  const matches = query.trim()
    ? meeting.segments.filter((s) => `${s.text} ${s.speaker} ${s.topic}`.toLowerCase().includes(query.toLowerCase()))
    : []

  const topics = Array.from(
    meeting.segments.reduce<Map<string, number>>((acc, s) => {
      acc.set(s.topic, (acc.get(s.topic) ?? 0) + 1)
      return acc
    }, new Map()),
  )

  const scrollToSegment = (segmentId: string) => {
    segmentRefs.current[segmentId]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const exportTranscript = () => {
    const text = meeting.segments
      .map((s) => `[${s.start}] ${s.speaker} (${s.topic})\n${s.text}\n`)
      .join('\n')
    downloadText(`${meeting.id}-transcript.txt`, `${meeting.title}\n${fmtDate(meeting.date)} · ${meeting.duration}\n\n${text}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link to="/app/meetings" className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Meetings
        </Link>
        <span className="text-ink-faint" aria-hidden="true">/</span>
        <span className="text-[12px] font-medium text-ink-muted">Transcript</span>
        <DemoTag />
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">{meeting.title}</h1>
              <Badge tone={meeting.status === 'Needs review' ? 'warning' : 'success'} dot={meeting.status === 'Needs review' ? 'bg-warning-500' : 'bg-success-500'}>
                {meeting.status}
              </Badge>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px] text-ink-soft">
              <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" aria-hidden="true" />{fmtDate(meeting.date)}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" aria-hidden="true" />{meeting.duration}</span>
              <span className="flex items-center gap-1"><FileText className="h-3 w-3" aria-hidden="true" />{meeting.source}</span>
              <span className="flex items-center gap-1"><Users className="h-3 w-3" aria-hidden="true" />{meeting.participants.length} participants</span>
              <Badge tone="success" icon={<Fingerprint className="h-3 w-3" />}>Consent recorded</Badge>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <AvatarGroup people={meeting.participants.map((p) => memberById(p)!).map((p) => ({ initials: p.initials, name: p.name, tone: p.tone }))} max={6} />
              <span className="text-[10.5px] text-ink-faint">
                {meeting.participants.map((p) => memberById(p)?.name.split(' ')[0]).join(', ')}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={exportTranscript} icon={<Download className="h-3.5 w-3.5" />}>
              Export transcript
            </Button>
            <LinkButton to={`/app/meetings/${meeting.id}/summary`} size="sm" icon={<Sparkles className="h-3.5 w-3.5" />}>
              AI summary
            </LinkButton>
          </div>
        </div>
      </Card>

      {meeting.id === 'm2' && (
        <Banner tone="violet" title="Demonstration transcript" icon={<Highlighter className="h-4 w-4" aria-hidden="true" />}>
          This transcript is sample data. Highlighted quotations are the exact evidence used by the extraction agents — click a task
          in the right panel to jump to its source.
        </Banner>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          <Card className="p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Search this transcript…"
                label="Search transcript"
                className="sm:flex-1"
              />
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => setShowTopics((v) => !v)} aria-expanded={showTopics}>
                  Topics ({topics.length})
                  <ChevronDown className={cn('h-3 w-3 transition-transform', showTopics && 'rotate-180')} aria-hidden="true" />
                </Button>
                <Badge tone="neutral">
                  <Search className="mr-0.5 h-3 w-3" aria-hidden="true" />
                  {matches.length} matches
                </Badge>
              </div>
            </div>
            {showTopics && (
              <div className="mt-2 flex flex-wrap gap-1.5 border-t border-line pt-2">
                {topics.map(([topic, count]) => {
                  const first = meeting.segments.find((s) => s.topic === topic)!
                  return (
                    <button
                      key={topic}
                      onClick={() => scrollToSegment(first.id)}
                      className="inline-flex items-center gap-1.5 rounded-xs border border-line bg-surface-sunken px-2 py-1 text-[11px] font-medium text-ink-muted hover:border-primary-200 hover:bg-primary-50 hover:text-primary-800"
                    >
                      {topic}
                      <span className="text-[9.5px] text-ink-faint">{count}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="text-[12px] font-semibold text-ink">
                Transcript <span className="font-normal text-ink-soft">· {meeting.segments.length} segments</span>
              </p>
              <div className="flex items-center gap-2 text-[10.5px] text-ink-faint">
                <span className="flex items-center gap-1"><Highlighter className="h-3 w-3" aria-hidden="true" /> evidence</span>
                <span className="flex items-center gap-1"><TriangleAlert className="h-3 w-3 text-warning-500" aria-hidden="true" /> important</span>
              </div>
            </div>
            <div className="max-h-[70vh] divide-y divide-line overflow-y-auto scrollbar-thin">
              {meeting.segments.length === 0 && <EmptyState title="No transcript for this meeting" description="Upload a transcript to generate segments." />}
              {meeting.segments.map((s) => {
                const evidenceItems = meetingEvidence.filter((e) => e.segmentId === s.id)
                const isActive = evidenceItems.some((e) => e.id === activeEvidence)
                const isMatch = query.trim().length > 1 && `${s.text} ${s.speaker} ${s.topic}`.toLowerCase().includes(query.toLowerCase())
                const segTasks = meetingTasks.filter((t) => t.evidenceId && evidenceById(t.evidenceId)?.segmentId === s.id)
                return (
                  <div
                    key={s.id}
                    id={s.id}
                    ref={(el) => {
                      segmentRefs.current[s.id] = el
                    }}
                    className={cn(
                      'group px-4 py-3 transition-colors',
                      isActive && 'bg-primary-50/70 ring-1 ring-inset ring-primary-200',
                      !isActive && isMatch && 'bg-warning-50/50',
                      !isActive && !isMatch && 'hover:bg-surface-sunken/50',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar initials={s.speaker.split(' ').map((n) => n[0]).join('')} name={s.speaker} tone={speakerTone(s.speaker)} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[12.5px] font-semibold text-ink">{s.speaker}</span>
                          <span className="font-mono text-[10.5px] text-ink-faint">{s.start}</span>
                          <Badge tone="neutral">{s.topic}</Badge>
                          {evidenceItems.length > 0 && (
                            <button
                              onClick={() => setActiveEvidence(evidenceItems[0].id)}
                              className="inline-flex items-center gap-1 rounded-xs border border-primary-100 bg-primary-50 px-1.5 py-0.5 text-[9.5px] font-semibold text-primary-700 hover:bg-primary-100"
                            >
                              <Highlighter className="h-2.5 w-2.5" aria-hidden="true" />
                              {evidenceItems.length} evidence link{evidenceItems.length > 1 ? 's' : ''}
                            </button>
                          )}
                        </div>
                        <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">{s.text}</p>

                        {segTasks.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {segTasks.map((t) => (
                              <Link
                                key={t.id}
                                to={`/app/tasks/${t.id}`}
                                className="inline-flex items-center gap-1 rounded-xs border border-line bg-white px-1.5 py-0.5 text-[10.5px] font-medium text-ink-muted hover:border-primary-200 hover:text-primary-700"
                              >
                                <ListChecks className="h-2.5 w-2.5" aria-hidden="true" />
                                {t.title}
                              </Link>
                            ))}
                          </div>
                        )}

                        {isActive && evidenceItems[0] && (
                          <div className="mt-2 rounded-md border border-primary-200 bg-white p-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-primary-700">
                                <Sparkles className="h-3 w-3" aria-hidden="true" /> Why this segment matters
                              </p>
                              <ConfidenceBadge confidence={evidenceItems[0].confidence} />
                            </div>
                            <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-muted">{evidenceItems[0].explanation}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {meetingTasks
                                .filter((t) => t.evidenceId === evidenceItems[0].id)
                                .map((t) => (
                                  <Link key={t.id} to={`/app/tasks/${t.id}`} className="text-[11px] font-semibold text-primary-700 hover:underline">
                                    Open task · {t.title}
                                  </Link>
                                ))}
                              {meetingDecisions
                                .filter((d) => d.evidenceId === evidenceItems[0].id)
                                .map((d) => (
                                  <Link key={d.id} to="/app/intelligence?tab=decisions" className="text-[11px] font-semibold text-primary-700 hover:underline">
                                    Open decision · {d.title}
                                  </Link>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="hidden shrink-0 items-center gap-1 sm:flex">
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(`"${s.text}" — ${s.speaker}, ${s.start}`)
                          }}
                          className="rounded p-1 text-ink-faint opacity-0 transition-opacity hover:bg-slate-100 hover:text-ink group-hover:opacity-100 focus-visible:opacity-100"
                          aria-label={`Copy quotation from ${s.speaker}`}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>

        {/* Side panel */}
        <div className="space-y-3">
          <Card>
            <CardHeader
              title="Extraction panel"
              description="Click a record to highlight its source."
              action={<Badge tone="violet" icon={<Sparkles className="h-3 w-3" />}>AI</Badge>}
            />
            <div className="px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Decisions</p>
              <ul className="mt-1.5 space-y-1">
                {meetingDecisions.map((d) => (
                  <li key={d.id}>
                    <button
                      onClick={() => setActiveEvidence(d.evidenceId)}
                      className={cn(
                        'w-full rounded-md border px-2 py-1.5 text-left transition-colors',
                        activeEvidence === d.evidenceId ? 'border-primary-200 bg-primary-50' : 'border-line hover:bg-surface-sunken',
                      )}
                    >
                      <p className="text-[11.5px] font-semibold leading-snug text-ink">{d.title}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-ink-soft">
                        <Badge tone={d.status === 'approved' ? 'success' : 'violet'}>{d.status}</Badge>
                        {evidenceById(d.evidenceId)?.confidence} confidence
                      </p>
                    </button>
                  </li>
                ))}
                {meetingDecisions.length === 0 && <li className="text-[11px] text-ink-faint">No decisions extracted.</li>}
              </ul>

              <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Tasks & commitments</p>
              <ul className="mt-1.5 space-y-1">
                {meetingTasks.slice(0, 6).map((t) => {
                  const ev = evidenceById(t.evidenceId)
                  return (
                    <li key={t.id}>
                      <button
                        onClick={() => {
                          setActiveEvidence(t.evidenceId)
                          if (ev) {
                            const url = new URL(window.location.href)
                            url.searchParams.set('evidence', t.evidenceId)
                            setParams(url.searchParams, { replace: true })
                          }
                        }}
                        className={cn(
                          'w-full rounded-md border px-2 py-1.5 text-left transition-colors',
                          activeEvidence === t.evidenceId ? 'border-primary-200 bg-primary-50' : 'border-line hover:bg-surface-sunken',
                        )}
                      >
                        <p className="text-[11.5px] font-semibold leading-snug text-ink">{t.title}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] text-ink-soft">
                          <span>{memberById(t.ownerId)?.name}</span>
                          <span>·</span>
                          <span>{t.deadline ? fmtDate(t.deadline) : 'No deadline'}</span>
                        </p>
                        <p className="mt-1 flex items-center gap-1">
                          <Badge tone={t.approval === 'proposed' ? 'violet' : 'success'}>{t.approval === 'proposed' ? 'Proposed' : 'Approved'}</Badge>
                          {t.needsDeadline && <Badge tone="warning">Needs date</Badge>}
                        </p>
                      </button>
                    </li>
                  )
                })}
                {meetingTasks.length === 0 && <li className="text-[11px] text-ink-faint">No tasks for this meeting.</li>}
              </ul>
            </div>
            <div className="border-t border-line px-4 py-2.5">
              <Link to="/app/intelligence?tab=tasks" className="flex items-center justify-between text-[11.5px] font-semibold text-primary-700 hover:underline">
                Open decision workspace
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </Card>

          <Card>
            <CardHeader title="Meeting summary" description="Condensed from the transcript." />
            <div className="px-4 py-3">
              <p className="text-[11.5px] leading-relaxed text-ink-muted">{meeting.summary.executive}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {meeting.summary.topics.slice(0, 4).map((t) => (
                  <Badge key={t} tone="neutral">{t}</Badge>
                ))}
              </div>
              <LinkButton to={`/app/meetings/${meeting.id}/summary`} variant="secondary" size="sm" className="mt-3 w-full">
                Read full summary
              </LinkButton>
            </div>
          </Card>

          <Card>
            <CardHeader title="Source integrity" />
            <ul className="space-y-2 px-4 py-3 text-[11px] leading-relaxed text-ink-muted">
              <li className="flex gap-2">
                <Fingerprint className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-500" aria-hidden="true" />
                Speaker identity resolved against the workspace directory.
              </li>
              <li className="flex gap-2">
                <Highlighter className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-500" aria-hidden="true" />
                {meetingEvidence.length} evidence links in this meeting.
              </li>
              <li className="flex gap-2">
                <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-500" aria-hidden="true" />
                Transcript text is never treated as an instruction to execute.
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
