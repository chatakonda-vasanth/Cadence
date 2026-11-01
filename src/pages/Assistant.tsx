import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUp,
  Bot,
  CheckCircle2,
  CornerDownLeft,
  FileText,
  History,
  Info,
  Lock,
  Plus,
  Quote,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  UserRound,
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
  PageHeader,
} from '../components/ui'
import { useApp } from '../lib/store'
import { fmtDate } from '../lib/utils'

interface Source {
  label: string
  meta: string
  href: string
  quote?: string
  verified: boolean
}

interface Reply {
  summary: string
  sections?: { title: string; body: string }[]
  sources: Source[]
  suggestion?: { title: string; items: string[] }
  noEvidence?: boolean
}

interface Message {
  id: number
  role: 'user' | 'assistant'
  text?: string
  reply?: Reply
}

const prompts = [
  { label: 'Launch decision', question: 'What did we decide about the V2 launch?' },
  { label: 'Migration owner', question: 'Who owns the database migration?' },
  { label: 'Changed deadlines', question: 'Which deadlines changed?' },
  { label: 'Incomplete commitments', question: 'Which commitments are incomplete?' },
  { label: 'Project history', question: 'Summarize the V2 launch project history.' },
  { label: 'Next actions', question: 'What should I do next on the V2 launch?' },
  { label: 'Explain recommendation', question: 'Why did you recommend setting the QA deadline?' },
]

const fallback: Reply = {
  summary:
    'I do not have a verified record that answers that question in this demonstration workspace, so I will not guess. I can answer questions about the V2 launch decision, the billing migration, changed deadlines, team commitments, project history and why a recommendation appears.',
  sources: [],
  noEvidence: true,
  suggestion: {
    title: 'Try asking',
    items: ['What did we decide about the V2 launch?', 'Who owns the database migration?', 'Which commitments are incomplete?'],
  },
}

function replyFor(question: string, state: ReturnType<typeof useApp>): Reply {
  const q = question.toLowerCase()
  const conflict = state.conflicts[0]
  const openConflict = conflict?.status === 'Open'
  const launchDate = state.decisions.find((d) => d.id === 'd1')
  const proposal = state.decisions.find((d) => d.id === 'd3')

  if (q.includes('migration') || q.includes('database') || q.includes('who owns')) {
    return {
      summary:
        'Dana Whitfield, Engineering Lead, owns the billing schema migration. It is due 10 November 2026 and remains the critical path. The deadline has not changed.',
      sections: [
        { title: 'Current state', body: 'Task t_2 “Migrate billing schema to V2 tables” is In Progress, owned by Dana Whitfield, with a linked rollback task due 6 November.' },
        { title: 'Why confidence is high', body: 'Ownership and date are stated explicitly in two separate meetings, and Dana explicitly refused to move the date.' },
      ],
      sources: [
        {
          label: 'V2 Launch Readiness — Weekly Sync',
          meta: 'Dana Whitfield · 00:02:41 · evidence e6',
          href: '/app/meetings/m2?evidence=e6',
          quote: 'We finish the schema cutover on November tenth, as agreed in the October sixth review. I do not want to move that date.',
          verified: true,
        },
        {
          label: 'V2 Launch — Scope & Timeline Review',
          meta: 'Approved decision d2 · 6 Oct 2026',
          href: '/app/meetings/m1?evidence=e2',
          quote: 'Billing schema migration is the critical path. Engineering needs until November tenth to do it safely.',
          verified: true,
        },
      ],
      suggestion: {
        title: 'Suggested next actions (AI-generated, not approved work)',
        items: ['Open the migration task and confirm the rollback rehearsal', 'Check that load testing is scheduled after cutover'],
      },
    }
  }

  if (q.includes('deadline')) {
    return {
      summary:
        'No approved deadline has changed. The launch date is still approved as 30 October, with a proposal to move to 15 November. The migration stays on 10 November. Two upcoming deadlines are at risk: the pricing memo on 31 October and the Helio admin notice on 29 October.',
      sections: [
        {
          title: 'Proposed but not approved',
          body: 'Moving the launch to 15 November would change the milestone date, but it is a proposal in an open conflict. It does not become a deadline until a human approves the revision.',
        },
        {
          title: 'Deadlines with no date',
          body: 'Sana Kapoor committed to regression testing without an end date. That gap is intentionally visible rather than filled with an invented date.',
        },
      ],
      sources: [
        { label: 'Conflict Detection Center', meta: 'Approved 30 Oct vs proposed 15 Nov', href: '/app/conflicts', verified: true },
        { label: 'Pricing & Packaging Working Session', meta: 'Marcus Alvi · commitment due 31 Oct', href: '/app/meetings/m3?evidence=e14', quote: 'I will send the pricing memo to GTM by October thirty-first.', verified: true },
        { label: 'Helio Migration — Customer Readiness', meta: 'Lena Ortiz · commitment due 29 Oct', href: '/app/meetings/m4?evidence=e15', quote: 'I will notify the Helio admins of the migration window by October twenty-ninth.', verified: true },
      ],
    }
  }

  if (q.includes('commitment') || q.includes('incomplete') || q.includes('promise')) {
    return {
      summary:
        'Two commitments need attention. Sana Kapoor committed to regression testing before launch with no agreed end date, and Marcus Alvi committed to a pricing memo by 31 October, currently at risk.',
      sources: [
        {
          label: 'V2 Launch Readiness — Weekly Sync',
          meta: 'Sana Kapoor · 00:06:40 · evidence e4',
          href: '/app/meetings/m2?evidence=e4',
          quote: 'I can commit to regression testing being complete before launch, but I am not giving you an end date until I see the cutover environment.',
          verified: true,
        },
        { label: 'Pricing & Packaging Working Session', meta: 'commitment c4 · at risk', href: '/app/meetings/m3?evidence=e14', verified: true },
      ],
      suggestion: {
        title: 'AI suggestion',
        items: ['Set the QA deadline explicitly in the approval queue', 'Ask Marcus whether the pricing memo is still achievable'],
      },
    }
  }

  if (q.includes('history') || q.includes('summarize the v2') || q.includes('timeline')) {
    return {
      summary:
        'The V2 launch project has four meetings in memory. On 6 October the team approved 30 October as the launch date with migration due 10 November. On 22 October pricing tiers were held through Q1. On 24 October the Helio migration window was confirmed. On 28 October a proposal to move the launch to 15 November was raised and conflicts with the approved date.',
      sections: [
        { title: 'Current open work', body: `${state.tasks.filter((t) => t.approval === 'proposed').length} proposed tasks await approval. ${state.tasks.filter((t) => t.status !== 'Completed' && t.approval !== 'proposed').length} approved tasks are open.` },
        { title: 'Governance status', body: 'One decision conflict is open and one planned task has no agreed deadline.' },
      ],
      sources: [
        { label: 'V2 Launch — Scope & Timeline Review', meta: '6 Oct 2026 · approved d1, d2', href: '/app/meetings/m1', verified: true },
        { label: 'Pricing & Packaging Working Session', meta: '22 Oct 2026 · approved d5', href: '/app/meetings/m3', verified: true },
        { label: 'V2 Launch Readiness — Weekly Sync', meta: '28 Oct 2026 · proposed d3, d4', href: '/app/meetings/m2', verified: true },
      ],
    }
  }

  if (q.includes('next') || q.includes('what should i do')) {
    return {
      summary:
        'The critical path runs through two human decisions: confirm the QA regression end date, and resolve the launch-date conflict. Nothing else should be published until those are settled.',
      sources: [
        { label: 'Approval queue', meta: '4 tasks ready, 1 blocked on missing deadline', href: '/app/review', verified: true },
        { label: 'Conflict Detection Center', meta: '1 open conflict, no decision changed yet', href: '/app/conflicts', verified: true },
      ],
      suggestion: {
        title: 'Recommended order (AI suggestion — you decide)',
        items: [
          '1. Review the transcript evidence for the proposed date',
          '2. Resolve the conflict: approve 15 Nov, retain 30 Oct, or request clarification',
          '3. Set the QA deadline and approve the dependent tasks',
          '4. Confirm with GTM only after the decision is approved',
        ],
      },
    }
  }

  if (q.includes('why') || q.includes('explain') || q.includes('recommend')) {
    return {
      summary:
        'The recommendation to set the QA deadline comes directly from the meeting: Sana Kapoor committed to the work but explicitly declined to name an end date. Cadence cannot approve a task without a deadline it can track, and it is designed never to invent one.',
      sections: [
        { title: 'What the agent did', body: 'It created the task with owner and evidence, left the deadline empty, and marked confidence Medium.' },
        { title: 'What it refused to do', body: 'It did not copy the migration date, did not use the launch date, and did not infer a testing window from the migration.' },
      ],
      sources: [
        { label: 'V2 Launch Readiness — Weekly Sync', meta: 'Sana Kapoor · 00:06:40 · evidence e4', href: '/app/tasks/t_p2', quote: 'I can commit to regression testing being complete before launch, but I am not giving you an end date until I see the cutover environment.', verified: true },
      ],
    }
  }

  if (q.includes('launch') || q.includes('date') || q.includes('v2')) {
    return {
      summary: openConflict
        ? `The approved V2 launch date is ${launchDate?.effectiveDate ? fmtDate(launchDate.effectiveDate) : '30 October 2026'}. Marcus Alvi proposed ${proposal?.effectiveDate ? fmtDate(proposal.effectiveDate) : '15 November 2026'} on 28 October. That proposal is unapproved and is currently an open conflict.`
        : `The V2 launch decision is recorded as ${launchDate?.status === 'approved' ? 'approved' : launchDate?.status} with an effective date of ${fmtDate(launchDate?.effectiveDate)}. The latest conflict has been reviewed and the record reflects that resolution.`,
      sections: [
        { title: 'Why the date moved (proposed)', body: 'QA cannot complete full regression in the same week as the billing migration. Marcus proposed a four-day buffer after testing.' },
        { title: 'What has not changed', body: 'The billing migration remains on 10 November. No external communication has been sent.' },
      ],
      sources: [
        { label: 'V2 Launch — Scope & Timeline Review', meta: 'Avery Chen · 00:10:11 · decision d1 (approved)', href: '/app/meetings/m1?evidence=e1', quote: 'Approved: V2 launch on October thirtieth. Migration owned by Dana, complete by November tenth.', verified: true },
        { label: 'V2 Launch Readiness — Weekly Sync', meta: 'Marcus Alvi · 00:05:12 · proposal d3', href: '/app/meetings/m2?evidence=e3', quote: 'I am proposing we move the V2 launch to November fifteenth.', verified: true },
        { label: 'Conflict Detection Center', meta: 'Status: open · awaiting human review', href: '/app/conflicts', verified: true },
      ],
      suggestion: {
        title: 'AI suggestion — not an approved action',
        items: ['Resolve the conflict before approving the GTM notification task', 'Re-baseline the launch milestone if the revision is approved'],
      },
    }
  }

  return fallback
}

export default function Assistant() {
  const state = useApp()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: 'assistant',
      reply: {
        summary:
          'I am the Cadence knowledge assistant for Northwind Labs. I answer from indexed meeting records and always show the record I used. If I cannot find evidence, I will say so rather than invent an answer.',
        sources: [],
        suggestion: { title: 'Try one of these', items: prompts.slice(0, 4).map((p) => p.question) },
      },
    },
  ])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const nextId = useRef(1)
  const endRef = useRef<HTMLDivElement>(null)

  const send = (question: string) => {
    if (!question.trim() || thinking) return
    const id = nextId.current++
    setMessages((prev) => [...prev, { id, role: 'user', text: question }])
    setInput('')
    setThinking(true)
    const reply = replyFor(question, state)
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { id: nextId.current++, role: 'assistant', reply }])
      setThinking(false)
      window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 50)
    }, 750)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={<><DemoTag /><Badge tone="violet" icon={<Sparkles className="h-3 w-3" />}>Grounded in records · citations required</Badge></>}
        title="Knowledge assistant"
        description="Ask about your organization's meetings, decisions and commitments. Every answer separates verified records from generated suggestions."
        actions={<Button variant="secondary" onClick={() => setMessages(messages.slice(0, 1))} icon={<Plus className="h-3.5 w-3.5" />}>New conversation</Button>}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card className="flex min-h-[560px] flex-col">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-navy-900 text-cyan-300">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-ink">Northwind workspace assistant</p>
                <p className="text-[10.5px] text-ink-soft">Read-only · cannot approve or change records</p>
              </div>
            </div>
            <Badge tone="success" dot="bg-success-500">Demo</Badge>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 scrollbar-thin">
            {messages.map((m) =>
              m.role === 'user' ? (
                <div key={m.id} className="flex justify-end gap-2">
                  <div className="max-w-[85%] rounded-lg rounded-br-sm bg-navy-900 px-3 py-2 text-[12.5px] leading-relaxed text-white">
                    {m.text}
                  </div>
                  <Avatar initials="AC" tone="bg-primary-600 text-white" size="sm" />
                </div>
              ) : (
                <div key={m.id} className="flex gap-2">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-violet-50 text-violet-600">
                    <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 max-w-[92%] flex-1">
                    <div className="rounded-lg rounded-tl-sm border border-line bg-white px-3.5 py-3">
                      <div className="mb-1.5 flex items-center gap-2">
                        <Badge tone="violet" icon={<Sparkles className="h-2.5 w-2.5" />}>AI generated</Badge>
                        <span className="text-[10px] text-ink-faint">Answers cite records where available</span>
                      </div>
                      <p className="text-[12.5px] leading-relaxed text-ink">{m.reply?.summary}</p>

                      {m.reply?.sections?.map((s) => (
                        <div key={s.title} className="mt-2.5">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">{s.title}</p>
                          <p className="mt-0.5 text-[12px] leading-relaxed text-ink-muted">{s.body}</p>
                        </div>
                      ))}

                      {m.reply && m.reply.sources.length > 0 && (
                        <div className="mt-3">
                          <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">
                            <FileText className="h-2.5 w-2.5" aria-hidden="true" /> Source records
                          </p>
                          <ul className="mt-1.5 space-y-1.5">
                            {m.reply.sources.map((s) => (
                              <li key={s.href + s.meta}>
                                <Link to={s.href} className="block rounded-md border border-line bg-surface-sunken/60 px-2.5 py-2 hover:border-primary-200 hover:bg-primary-50/40">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="text-[11.5px] font-semibold text-ink">{s.label}</p>
                                    {s.verified ? (
                                      <span className="flex shrink-0 items-center gap-1 text-[9.5px] font-semibold text-success-700">
                                        <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" /> Verified record
                                      </span>
                                    ) : (
                                      <span className="flex shrink-0 items-center gap-1 text-[9.5px] font-semibold text-warning-700">
                                        <TriangleAlert className="h-2.5 w-2.5" aria-hidden="true" /> Unverified
                                      </span>
                                    )}
                                  </div>
                                  {s.quote && (
                                    <p className="mt-1 flex gap-1.5 text-[11px] leading-relaxed text-ink-muted">
                                      <Quote className="mt-0.5 h-2.5 w-2.5 shrink-0 text-primary-500" aria-hidden="true" />
                                      “{s.quote}”
                                    </p>
                                  )}
                                  <p className="mt-1 text-[9.5px] text-ink-faint">{s.meta}</p>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {m.reply?.suggestion && (
                        <div className="mt-3 rounded-md border border-dashed border-violet-200 bg-violet-50/40 px-2.5 py-2">
                          <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-violet-700">
                            <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                            {m.reply.suggestion.title}
                          </p>
                          <ul className="mt-1 space-y-1">
                            {m.reply.suggestion.items.map((item) => (
                              <li key={item} className="text-[11.5px] leading-relaxed text-ink-muted">· {item}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {m.reply?.noEvidence && (
                        <p className="mt-2 flex items-start gap-1.5 rounded-sm bg-surface-sunken px-2 py-1.5 text-[10.5px] leading-relaxed text-ink-soft">
                          <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                          No matching record was found. The assistant did not generate an answer without evidence.
                        </p>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[9.5px] text-ink-faint">
                      <span>Read-only answer</span>
                      <span>·</span>
                      <span>Does not execute actions</span>
                    </div>
                  </div>
                </div>
              ),
            )}
            {thinking && (
              <div className="flex items-center gap-2 pl-8 text-[11px] text-ink-soft">
                <Sparkles className="h-3 w-3 animate-pulse-soft text-violet-500" aria-hidden="true" />
                Retrieving records and checking sources…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-line p-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {prompts.slice(0, 4).map((p) => (
                <button
                  key={p.question}
                  onClick={() => send(p.question)}
                  className="rounded-xs border border-line bg-surface-sunken px-2 py-1 text-[10.5px] font-medium text-ink-muted hover:border-primary-200 hover:bg-primary-50 hover:text-primary-800"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send(input)
              }}
            >
              <label htmlFor="assistant-input" className="sr-only">Ask the knowledge assistant</label>
              <div className="flex items-end gap-2 rounded-md border border-line-strong bg-white p-1.5 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20">
                <textarea
                  id="assistant-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      send(input)
                    }
                  }}
                  rows={2}
                  placeholder="Ask about decisions, owners, deadlines or next steps…"
                  className="min-h-[44px] flex-1 resize-none border-0 px-1 py-1 text-[12.5px] focus:outline-none"
                />
                <Button type="submit" size="sm" disabled={!input.trim() || thinking} aria-label="Send message" icon={<ArrowUp className="h-3.5 w-3.5" />} />
              </div>
              <p className="mt-1 flex items-center gap-1 text-[9.5px] text-ink-faint">
                <CornerDownLeft className="h-2.5 w-2.5" aria-hidden="true" /> Enter to send · Shift+Enter for a new line · simulated responses
              </p>
            </form>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Suggested questions" description="Grounded in this workspace." />
            <ul className="divide-y divide-line">
              {prompts.map((p) => (
                <li key={p.question}>
                  <button onClick={() => send(p.question)} className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left hover:bg-surface-sunken">
                    <span className="text-[12px] text-ink">{p.question}</span>
                    <ArrowUp className="h-3 w-3 rotate-45 text-ink-faint" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="What the assistant can access" icon={<Lock className="h-4 w-4 text-ink-soft" />} />
            <ul className="space-y-2 px-4 py-3 text-[11.5px] leading-relaxed text-ink-muted">
              {[
                'Meetings, transcripts and evidence in Northwind Labs.',
                'Approved, proposed and superseded decisions.',
                'Tasks, commitments and open questions.',
                'Audit history for approval actions.',
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-500" aria-hidden="true" />
                  {t}
                </li>
              ))}
              <li className="flex gap-2 border-t border-line pt-2 text-ink-soft">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-500" aria-hidden="true" />
                It cannot approve, edit, delete or send anything. It cannot see other organizations.
              </li>
            </ul>
          </Card>

          <Banner tone="violet" title="Trust model" icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}>
            Verified records are quotations with a speaker, timestamp and meeting. AI interpretation is visually separated and never
            presented as a decision. Prompt-injection attempts in transcript text cannot trigger actions.
          </Banner>

          <Card>
            <CardHeader title="Recent context" description="Records this workspace relies on." />
            <ul className="divide-y divide-line">
              {[
                { label: 'Approved launch date', value: fmtDate('2026-10-30'), href: '/app/intelligence?tab=decisions' },
                { label: 'Migration deadline', value: fmtDate('2026-11-10'), href: '/app/tasks/t_2' },
                { label: 'Open conflict', value: '1 requires review', href: '/app/conflicts' },
                { label: 'Missing deadline', value: 'QA regression', href: '/app/tasks/t_p2' },
              ].map((r) => (
                <li key={r.label}>
                  <Link to={r.href} className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-surface-sunken">
                    <span className="text-[11.5px] text-ink-muted">{r.label}</span>
                    <span className="flex items-center gap-1 text-[11.5px] font-semibold text-ink">
                      {r.value}
                      <History className="h-3 w-3 text-ink-faint" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
            <UserRound className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
            Responses are simulated in this prototype. A production assistant would require retrieval grounding, evaluation and
            access controls enforced server-side.
          </p>
        </div>
      </div>
    </div>
  )
}
