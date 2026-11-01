import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  CircleHelp,
  CornerDownLeft,
  Filter,
  GitBranch,
  History,
  Library,
  Quote,
  Search,
  Send,
  Sparkles,
  TriangleAlert,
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
  SearchInput,
  Tabs,
} from '../components/ui'
import { useApp } from '../lib/store'
import { decisionById, evidenceById, meetings, memberById, openQuestions as seedQuestions, tasks as seedTasks } from '../lib/data'
import { cn, fmtDate, fmtDateTime } from '../lib/utils'

interface Answer {
  question: string
  summary: string
  facts: { text: string; source: { label: string; href: string; meta: string } }[]
  interpretation?: string
  suggestions?: string[]
}

const answers: Answer[] = [
  {
    question: 'What did we decide about the V2 launch?',
    summary:
      'The approved V2 launch date is 30 October 2026. On 28 October, Marcus Alvi proposed moving it to 15 November. That proposal is not approved and is currently an open conflict with the earlier decision.',
    facts: [
      {
        text: '“Approved: V2 launch on October thirtieth. Migration owned by Dana, complete by November tenth.”',
        source: { label: 'V2 Launch — Scope & Timeline Review', href: '/app/meetings/m1?evidence=e1', meta: 'Avery Chen · 00:10:11 · approved decision d1' },
      },
      {
        text: '“I am proposing we move the V2 launch to November fifteenth… keeps the migration date unchanged.”',
        source: { label: 'V2 Launch Readiness — Weekly Sync', href: '/app/meetings/m2?evidence=e3', meta: 'Marcus Alvi · 00:05:12 · proposal d3' },
      },
    ],
    interpretation:
      'The 15 Nov date would only become the approved date if a reviewer explicitly approves the revision in Conflict Detection. Until then, the 30 Oct decision remains authoritative.',
    suggestions: ['Resolve the launch-date conflict', 'Confirm the QA regression deadline'],
  },
  {
    question: 'Who owns the database migration?',
    summary:
      'Dana Whitfield, Engineering Lead, owns the billing schema migration. The deadline is 10 November 2026 and it is tracked as an approved task (t_2) in the V2 Product Launch project.',
    facts: [
      {
        text: '“Migration itself is on track. We finish the schema cutover on November tenth, as agreed in the October sixth review. I do not want to move that date.”',
        source: { label: 'V2 Launch Readiness — Weekly Sync', href: '/app/meetings/m2?evidence=e6', meta: 'Dana Whitfield · 00:02:41 · confident, explicit' },
      },
      {
        text: '“Billing schema migration is the critical path. Engineering needs until November tenth to do it safely.”',
        source: { label: 'V2 Launch — Scope & Timeline Review', href: '/app/meetings/m1?evidence=e2', meta: 'Dana Whitfield · 00:06:40 · approved decision d2' },
      },
    ],
    interpretation: 'Ownership is explicit and repeated across two meetings, so confidence is high. The date has not moved.',
    suggestions: ['Open the migration task', 'Check migration dependencies'],
  },
  {
    question: 'Which deadlines changed?',
    summary:
      'No approved deadline has changed. The migration remains 10 Nov. A launch-date change from 30 Oct to 15 Nov is proposed but unapproved. Two other deadlines are at risk: the pricing memo (31 Oct) and the Helio admin notice (29 Oct).',
    facts: [
      {
        text: 'Approved launch date: 30 Oct 2026. Proposed alternative: 15 Nov 2026 (status: proposed, conflict open).',
        source: { label: 'Conflict Detection Center', href: '/app/conflicts', meta: 'Detected 28 Oct · awaiting human review' },
      },
      {
        text: '“I will send the pricing memo to GTM by October thirty-first.”',
        source: { label: 'Pricing & Packaging Working Session', href: '/app/meetings/m3?evidence=e14', meta: 'Marcus Alvi · 00:06:20 · task t_13' },
      },
      {
        text: '“I will notify the Helio admins of the migration window by October twenty-ninth.”',
        source: { label: 'Helio Migration — Customer Readiness', href: '/app/meetings/m4?evidence=e15', meta: 'Lena Ortiz · 00:02:38 · task t_15' },
      },
    ],
    interpretation:
      'Only approved changes belong here. A proposal is listed with its status so it cannot be mistaken for a change that already happened.',
    suggestions: ['Review tasks due this week', 'See the conflict timeline'],
  },
  {
    question: 'Which commitments are incomplete?',
    summary:
      'Two commitments are incomplete or at risk. Sana Kapoor committed to regression testing before launch without an end date, and Marcus Alvi’s pricing memo to GTM is due 31 October and at risk.',
    facts: [
      {
        text: '“I can commit to regression testing being complete before launch, but I am not giving you an end date until I see the cutover environment.”',
        source: { label: 'V2 Launch Readiness — Weekly Sync', href: '/app/meetings/m2?evidence=e4', meta: 'Sana Kapoor · 00:06:40 · no deadline committed' },
      },
      {
        text: 'Commitment: send pricing memo to GTM by 31 October. Status: at risk.',
        source: { label: 'Pricing & Packaging Working Session', href: '/app/meetings/m3', meta: 'Marcus Alvi · commitment c4' },
      },
    ],
    interpretation:
      'An incomplete commitment is not the same as an overdue task. Cadence keeps the original wording and does not convert it into a dated task without human input.',
    suggestions: ['Assign the QA deadline', 'Open commitments'],
  },
]

const suggestions = [
  'What did we decide about the V2 launch?',
  'Who owns the database migration?',
  'Which deadlines changed?',
  'Which commitments are incomplete?',
]

export default function Memory() {
  const { decisions, commitments, openQuestions, meetings: storeMeetings } = useApp()
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('all')
  const [thread, setThread] = useState<{ role: 'user' | 'assistant'; content: string | Answer }[]>([])
  const [ask, setAsk] = useState('')
  const [thinking, setThinking] = useState(false)

  const findAnswer = (q: string): Answer => {
    const text = q.toLowerCase()
    const match =
      answers.find((a) => a.question.toLowerCase() === text) ??
      answers.find((a) =>
        a.question
          .toLowerCase()
          .replace(/[?]/g, '')
          .split(' ')
          .filter((w) => w.length > 4)
          .some((w) => text.includes(w)),
      ) ??
      answers.find((a) => {
        if (text.includes('launch') || text.includes('date')) return a.question.includes('launch')
        if (text.includes('migration') || text.includes('database') || text.includes('who owns')) return a.question.includes('migration')
        if (text.includes('deadline')) return a.question.includes('deadlines')
        if (text.includes('commit') || text.includes('incomplete')) return a.question.includes('commitments')
        return false
      })
    if (match) return match
    return {
      question: q,
      summary:
        'I could not find a verified record matching that question in this demonstration workspace. I will not guess. Try asking about the V2 launch date, the database migration owner, changed deadlines or incomplete commitments.',
      facts: [],
      interpretation: 'Unanswered questions stay unanswered rather than being filled with model speculation.',
      suggestions,
    }
  }

  const submit = (question: string) => {
    if (!question.trim()) return
    const answer = findAnswer(question)
    setThread((prev) => [...prev, { role: 'user', content: question }])
    setAsk('')
    setThinking(true)
    window.setTimeout(() => {
      setThinking(false)
      setThread((prev) => [...prev, { role: 'assistant', content: answer }])
    }, 700)
  }

  const q = query.toLowerCase()
  const matchedDecisions = decisions.filter((d) => !q || `${d.title} ${d.detail} ${d.impact}`.toLowerCase().includes(q))
  const matchedCommitments = commitments.filter((c) => !q || c.statement.toLowerCase().includes(q))
  const matchedQuestions = openQuestions.filter((o) => !q || o.question.toLowerCase().includes(q))
  const matchedMeetings = storeMeetings.filter((m) => !q || `${m.title} ${m.summary.executive} ${m.summary.topics.join(' ')}`.toLowerCase().includes(q))
  const resultCount = matchedDecisions.length + matchedCommitments.length + matchedMeetings.length + matchedQuestions.length

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={<><DemoTag /><Badge tone="violet" icon={<Library className="h-3 w-3" />}>{decisions.length} decisions · {storeMeetings.length} meetings indexed</Badge></>}
        title="Organizational memory"
        description="The durable record of what your organization decided, promised and left open — with the conversation attached. Answers cite records; they never rely on the model's memory."
        actions={
          <>
            <LinkButton to="/app/conflicts" variant="secondary" icon={<TriangleAlert className="h-3.5 w-3.5" />}>Conflicts</LinkButton>
            <LinkButton to="/app/assistant" icon={<Sparkles className="h-3.5 w-3.5" />}>Full assistant</LinkButton>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card className="p-3">
            <SearchInput value={query} onChange={setQuery} placeholder="Search decisions, commitments, meetings…" className="w-full" />
            <div className="mt-2">
              <Tabs
                size="sm"
                ariaLabel="Memory scope"
                active={scope}
                onChange={setScope}
                items={[
                  { id: 'all', label: 'All records', count: resultCount },
                  { id: 'decisions', label: 'Decisions', count: matchedDecisions.length },
                  { id: 'commitments', label: 'Commitments', count: matchedCommitments.length },
                  { id: 'questions', label: 'Open questions', count: matchedQuestions.length },
                  { id: 'meetings', label: 'Meetings', count: matchedMeetings.length },
                ]}
              />
            </div>
          </Card>

          {(scope === 'all' || scope === 'decisions') && (
            <Card>
              <CardHeader title="Decisions in memory" description="Approved decisions stay authoritative; proposals never overwrite them." action={<Badge tone="neutral">{matchedDecisions.length}</Badge>} />
              {matchedDecisions.length === 0 ? (
                <EmptyState compact title="No decisions match" description="Try a different term, for example “migration”." />
              ) : (
                <ul className="divide-y divide-line">
                  {matchedDecisions.map((d) => {
                    const ev = evidenceById(d.evidenceId)
                    return (
                      <li key={d.id} className="px-4 py-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <Link to="/app/intelligence?tab=decisions" className="text-[12.5px] font-semibold text-ink hover:text-primary-700">
                            {d.title}
                          </Link>
                          <Badge tone={d.status === 'approved' ? 'success' : d.status === 'proposed' ? 'violet' : d.status === 'rejected' ? 'danger' : 'neutral'} dot={d.status === 'approved' ? 'bg-success-500' : undefined}>
                            {d.status}
                          </Badge>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-ink-muted">{d.detail}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-ink-soft">
                          <span>{fmtDate(d.decidedOn)}</span>
                          <span>·</span>
                          <span>{memberById(d.ownerId)?.name}</span>
                          <span>·</span>
                          <Link to={`/app/meetings/${d.meetingId}${ev ? `?evidence=${ev.id}` : ''}`} className="font-medium text-primary-700 hover:underline">
                            {meetings.find((m) => m.id === d.meetingId)?.title}
                          </Link>
                          <ConfidenceBadge confidence={d.confidence} />
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>
          )}

          {(scope === 'all' || scope === 'commitments') && (
            <Card>
              <CardHeader title="Team commitments" description="Includes commitments with no agreed date." />
              <ul className="divide-y divide-line">
                {matchedCommitments.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-start justify-between gap-2 px-4 py-2.5">
                    <div className="flex min-w-0 gap-2">
                      <Avatar initials={memberById(c.memberId)?.initials ?? ''} tone={memberById(c.memberId)?.tone} size="xs" />
                      <div className="min-w-0">
                        <p className="text-[12px] text-ink">{c.statement}</p>
                        <p className="text-[10.5px] text-ink-soft">
                          {memberById(c.memberId)?.name} · {c.deadline ? fmtDate(c.deadline) : 'No deadline committed'}
                        </p>
                      </div>
                    </div>
                    <Badge tone={c.status === 'Incomplete' ? 'warning' : c.status === 'At risk' ? 'danger' : 'success'} dot={c.status === 'Incomplete' ? 'bg-warning-500' : c.status === 'At risk' ? 'bg-danger-500' : 'bg-success-500'}>
                      {c.status}
                    </Badge>
                  </li>
                ))}
                {matchedCommitments.length === 0 && <li><EmptyState compact title="No commitments match" /></li>}
              </ul>
            </Card>
          )}

          {(scope === 'all' || scope === 'questions') && matchedQuestions.length > 0 && (
            <Card>
              <CardHeader title="Unresolved questions" description="Tracked separately from tasks." />
              <ul className="divide-y divide-line">
                {matchedQuestions.map((o) => (
                  <li key={o.id} className="flex items-start justify-between gap-2 px-4 py-2.5">
                    <div className="flex gap-2">
                      <CircleHelp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-600" aria-hidden="true" />
                      <div>
                        <p className="text-[12px] text-ink">{o.question}</p>
                        <p className="text-[10.5px] text-ink-soft">{meetings.find((m) => m.id === o.meetingId)?.title} · raised {fmtDate(meetings.find((m) => m.id === o.meetingId)?.date)}</p>
                      </div>
                    </div>
                    <Badge tone={o.status === 'Answered' ? 'success' : 'warning'}>{o.status}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {(scope === 'all' || scope === 'meetings') && (
            <Card>
              <CardHeader title="Meeting references" description="Every indexed conversation." />
              <ul className="divide-y divide-line">
                {matchedMeetings.map((m) => (
                  <li key={m.id} className="flex items-start justify-between gap-2 px-4 py-2.5">
                    <div className="flex min-w-0 gap-2">
                      <History className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-soft" aria-hidden="true" />
                      <div className="min-w-0">
                        <Link to={`/app/meetings/${m.id}`} className="truncate text-[12px] font-medium text-ink hover:text-primary-700">
                          {m.title}
                        </Link>
                        <p className="text-[10.5px] text-ink-soft">{fmtDate(m.date)} · {m.duration} · {m.segments.length} segments</p>
                      </div>
                    </div>
                    <Link to={`/app/meetings/${m.id}/summary`} className="shrink-0 text-[10.5px] font-semibold text-primary-700 hover:underline">
                      Summary
                    </Link>
                  </li>
                ))}
                {matchedMeetings.length === 0 && <li><EmptyState compact title="No meetings match" /></li>}
              </ul>
            </Card>
          )}
        </div>

        {/* Q&A */}
        <div className="space-y-4">
          <Card className="border-primary-100">
            <CardHeader
              title="Ask organizational memory"
              description="Answers are grounded in records and cite every source."
              icon={<Sparkles className="h-4 w-4 text-violet-500" />}
              action={<Badge tone="violet">AI + citations</Badge>}
            />
            <div className="max-h-[360px] space-y-3 overflow-y-auto px-4 py-3 scrollbar-thin">
              {thread.length === 0 && (
                <div className="rounded-md border border-dashed border-line-strong bg-surface-sunken/60 p-3">
                  <p className="text-[11.5px] leading-relaxed text-ink-soft">
                    Ask about this workspace. The assistant only answers from indexed records and will say when it cannot find
                    evidence.
                  </p>
                  <p className="mt-2 flex flex-wrap gap-1.5">
                    {suggestions.map((s) => (
                      <button key={s} onClick={() => submit(s)} className="rounded-xs border border-line bg-white px-2 py-1 text-[10.5px] font-medium text-ink-muted hover:border-primary-200 hover:text-primary-700">
                        {s}
                      </button>
                    ))}
                  </p>
                </div>
              )}
              {thread.map((m, i) =>
                m.role === 'user' ? (
                  <div key={i} className="ml-8 rounded-md rounded-br-sm bg-navy-900 px-3 py-2 text-[12px] text-white">
                    {m.content as string}
                  </div>
                ) : (
                  <div key={i} className="rounded-md border border-line bg-white p-3">
                    <p className="text-[11.5px] leading-relaxed text-ink">{(m.content as Answer).summary}</p>
                    {(m.content as Answer).facts.length > 0 && (
                      <div className="mt-2 space-y-2">
                        <p className="text-[9.5px] font-semibold uppercase tracking-wide text-ink-faint">Verified sources</p>
                        {(m.content as Answer).facts.map((f, j) => (
                          <Link key={j} to={f.source.href} className="block rounded-sm border border-line bg-surface-sunken/60 px-2 py-1.5 hover:border-primary-200">
                            <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-muted">
                              <Quote className="mt-0.5 h-2.5 w-2.5 shrink-0 text-primary-500" aria-hidden="true" />
                              {f.text}
                            </p>
                            <p className="mt-1 text-[9.5px] text-ink-faint">{f.source.label} · {f.source.meta}</p>
                          </Link>
                        ))}
                      </div>
                    )}
                    {(m.content as Answer).interpretation && (
                      <p className="mt-2 rounded-sm border border-violet-100 bg-violet-50/60 px-2 py-1.5 text-[10.5px] leading-relaxed text-violet-700">
                        <Sparkles className="mr-1 inline h-2.5 w-2.5" aria-hidden="true" />
                        AI interpretation — not a verified record. {(m.content as Answer).interpretation}
                      </p>
                    )}
                    {(m.content as Answer).suggestions && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {(m.content as Answer).suggestions!.map((s) => (
                          <button key={s} onClick={() => submit(s)} className="rounded-xs border border-line px-1.5 py-0.5 text-[10px] text-ink-soft hover:border-primary-200 hover:text-primary-700">
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ),
              )}
              {thinking && (
                <div className="flex items-center gap-2 text-[11px] text-ink-soft">
                  <Sparkles className="h-3 w-3 animate-pulse-soft text-violet-500" aria-hidden="true" />
                  Checking records and citations…
                </div>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                submit(ask)
              }}
              className="border-t border-line p-3"
            >
              <label htmlFor="memory-ask" className="sr-only">Ask organizational memory</label>
              <div className="flex items-end gap-2">
                <textarea
                  id="memory-ask"
                  value={ask}
                  onChange={(e) => setAsk(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      submit(ask)
                    }
                  }}
                  rows={2}
                  placeholder="Ask about decisions, owners or deadlines…"
                  className="min-h-[56px] flex-1 resize-none rounded-md border border-line-strong px-2.5 py-2 text-[12px] focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
                <Button type="submit" size="md" disabled={!ask.trim()} aria-label="Send question" icon={<Send className="h-3.5 w-3.5" />} />
              </div>
              <p className="mt-1 flex items-center gap-1 text-[9.5px] text-ink-faint">
                <CornerDownLeft className="h-2.5 w-2.5" aria-hidden="true" /> Enter to send · Shift+Enter for a new line
              </p>
            </form>
          </Card>

          <Card>
            <CardHeader title="Memory integrity" description="How the index behaves." />
            <ul className="space-y-2 px-4 py-3 text-[11px] leading-relaxed text-ink-muted">
              {[
                'Approved decisions are immutable until a conflict is resolved.',
                'Superseded decisions remain searchable with their original evidence.',
                'Answers without a verified record say so explicitly.',
                'Cross-workspace memory is not visible in this workspace.',
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-500" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-4 py-2.5">
              <Link to="/app/audit" className="flex items-center justify-between text-[11px] font-semibold text-primary-700 hover:underline">
                See memory changes in audit history
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </Card>

          <div className="rounded-md border border-dashed border-line-strong px-3 py-2.5">
            <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
              <BookOpenCheck className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
              {seedTasks.length} tasks and {seedQuestions.length} open questions are indexed in this demonstration workspace. Answers
              are simulated and are not generated by a live model.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
