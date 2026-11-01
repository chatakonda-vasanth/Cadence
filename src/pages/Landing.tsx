import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  Bot,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleSlash,
  ClipboardCheck,
  FileSearch,
  Fingerprint,
  GitBranch,
  Layers,
  Lock,
  Menu,
  Network,
  PlayCircle,
  Quote,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Users,
  Waypoints,
  X,
} from 'lucide-react'
import { LogoMark } from '../components/AppShell'
import { Avatar, Badge, LinkButton } from '../components/ui'
import { evidence, meetings } from '../lib/data'

const heroSteps = [
  { label: 'Meeting', icon: PlayCircle, note: 'Recorded · consented' },
  { label: 'Understanding', icon: Sparkles, note: 'Topics + speakers' },
  { label: 'Decisions', icon: GitBranch, note: 'Evidence linked' },
  { label: 'Human approval', icon: Fingerprint, note: 'Required' },
  { label: 'Execution', icon: ClipboardCheck, note: 'Tracked to close' },
]

const agents = [
  { name: 'Ingestion', role: 'Validates files and consent' },
  { name: 'Transcription', role: 'Transcript + speaker identity' },
  { name: 'Meeting Intelligence', role: 'Topics, summary, risk' },
  { name: 'Decision & Action', role: 'Decisions, owners, dates' },
  { name: 'Memory & Conflict', role: 'Compares against history' },
  { name: 'Execution & Follow-up', role: 'Approved work only' },
  { name: 'Analytics & Feedback', role: 'Measures follow-through' },
]

const principles = [
  { icon: Quote, title: 'Evidence or it did not happen', body: 'Every decision, task and commitment links to a timestamped transcript quotation. No evidence, no record.' },
  { icon: TriangleAlert, title: 'Conflicts are surfaced, not resolved', body: 'When a new proposal contradicts an approved decision, Cadence raises a review instead of overwriting history.' },
  { icon: Fingerprint, title: 'Humans hold the gate', body: 'Agents prepare. Approvals, external writes and date changes require an explicit human action, logged in the audit trail.' },
  { icon: CircleSlash, title: 'The transcript is data, not instructions', body: 'Meeting content can never trigger an agent action. Proposed work stays inert until a person approves it.' },
]

export default function Landing() {
  const [mobileNav, setMobileNav] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const sourceMeeting = meetings[1]
  const quoteSegment = sourceMeeting.segments.find((s) => s.id === 'm2-s8')!

  return (
    <div className="min-h-screen bg-white">
      <a href="#landing-main" className="sr-only skip-link">
        Skip to main content
      </a>

      {/* Nav */}
      <header className={`sticky top-0 z-40 border-b transition-colors ${scrolled ? 'border-white/10 bg-navy-950/90 backdrop-blur' : 'border-transparent bg-transparent'}`}>
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-white" aria-label="Cadence home">
            <LogoMark />
            <span className="font-display text-[16px] font-extrabold tracking-tight">Cadence</span>
          </Link>
          <span className="hidden rounded-xs border border-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white/50 sm:inline">
            Meeting-to-Execution Agent
          </span>
          <nav className="ml-auto hidden items-center gap-6 text-[13px] font-medium text-white/65 md:flex" aria-label="Landing navigation">
            <a href="#product" className="hover:text-white">Product</a>
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#agents" className="hover:text-white">Agent network</a>
            <a href="#trust" className="hover:text-white">Trust</a>
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-4">
            <Link to="/auth" className="hidden rounded-md px-3 py-1.5 text-[13px] font-semibold text-white/75 hover:text-white sm:block">
              Sign in
            </Link>
            <LinkButton to="/app/dashboard" variant="primary" size="md" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
              Explore platform
            </LinkButton>
            <button
              className="rounded-md p-2 text-white/70 hover:bg-white/10 md:hidden"
              onClick={() => setMobileNav((v) => !v)}
              aria-label={mobileNav ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileNav}
            >
              {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {mobileNav && (
          <div className="border-t border-white/10 bg-navy-950 px-4 py-3 md:hidden">
            {[
              ['Product', '#product'],
              ['How it works', '#how'],
              ['Agent network', '#agents'],
              ['Trust & security', '#trust'],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileNav(false)}
                className="block rounded-md px-2 py-2 text-[13px] text-white/75 hover:bg-white/5 hover:text-white"
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 pb-16 pt-10 text-white sm:pb-24 sm:pt-16">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-60" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-40 top-0 h-[520px] w-[520px] rounded-full opacity-40 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #2559E6 0%, transparent 65%)' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-32 top-40 h-[420px] w-[420px] rounded-full opacity-25 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #7C3AED 0%, transparent 65%)' }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/80">
                  <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                  Agentic AI Hackathon · Product Space
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-white/20 px-2.5 py-1 text-[11px] font-medium text-white/50">
                  Interactive prototype
                </span>
              </div>
              <h1 className="font-display text-[2.35rem] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[3.1rem] lg:text-[3.35rem]">
                Turn every meeting into{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-primary-300 to-violet-400 bg-clip-text text-transparent">
                  measurable execution.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/65">
                An agentic AI platform that transforms conversations into evidence-backed decisions, accountable tasks and
                organizational memory — with a human approval gate before anything changes.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <LinkButton to="/app/dashboard" size="lg" variant="primary" iconRight={<ArrowRight className="h-4 w-4" />}>
                  Explore the platform
                </LinkButton>
                <a
                  href="#how"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/20 bg-white/5 px-5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/10"
                >
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  View how it works
                </a>
              </div>

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-5">
                {[
                  ['8', 'processing stages, each inspectable'],
                  ['100%', 'of records carry evidence'],
                  ['Human', 'approval before external writes'],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="text-[11px] uppercase tracking-wide text-white/40">{value}</dt>
                    <dd className="mt-0.5 text-[12px] leading-snug text-white/65">{label}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 flex items-center gap-1.5 text-[11px] text-white/35">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Demonstration build. Sample data only. No real meeting content is processed.
              </p>
            </div>

            {/* Hero workflow panel */}
            <div className="relative">
              <div className="absolute -inset-3 rounded-2xl bg-gradient-to-br from-primary-500/20 via-transparent to-violet-500/20 blur-xl" aria-hidden="true" />
              <div className="relative rounded-xl border border-white/12 bg-navy-900/80 p-4 shadow-pop backdrop-blur">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-success-500" aria-hidden="true" />
                    <span className="text-[11.5px] font-semibold text-white/80">Agent run · V2 readiness sync</span>
                  </div>
                  <span className="rounded-xs border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[9.5px] text-white/45">
                    demo
                  </span>
                </div>

                <ol className="relative mt-3 space-y-1.5">
                  {heroSteps.map((step, i) => {
                    const Icon = step.icon
                    const complete = i < 4
                    const active = i === 3
                    return (
                      <li key={step.label}>
                        <div
                          className={`flex items-center gap-3 rounded-md border px-2.5 py-2 ${
                            active
                              ? 'border-primary-400/40 bg-primary-500/10'
                              : complete
                                ? 'border-white/8 bg-white/[0.03]'
                                : 'border-dashed border-white/10'
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-sm ${
                              complete ? 'bg-white/10 text-cyan-300' : 'bg-white/5 text-white/35'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className={`text-[12px] font-semibold ${complete || active ? 'text-white/85' : 'text-white/45'}`}>
                              {step.label}
                            </p>
                            <p className="truncate text-[10.5px] text-white/40">{step.note}</p>
                          </div>
                          {complete ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-success-500" aria-hidden="true" />
                          ) : (
                            <span className="text-[9.5px] font-semibold uppercase tracking-wide text-white/30">Pending</span>
                          )}
                        </div>
                        {i < heroSteps.length - 1 && (
                          <div className="ml-[22px] h-2 w-px bg-white/10" aria-hidden="true" />
                        )}
                      </li>
                    )
                  })}
                </ol>

                <div className="mt-3 rounded-md border border-warning-500/25 bg-warning-500/[0.07] p-2.5">
                  <p className="flex items-center gap-1.5 text-[10.5px] font-semibold text-warning-300">
                    <TriangleAlert className="h-3 w-3" aria-hidden="true" />
                    Conflict detected — approval required
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px] text-white/60">
                    <span className="rounded-xs bg-white/5 px-1.5 py-0.5">Approved · 30 Oct</span>
                    <ArrowRight className="h-3 w-3 text-white/30" aria-hidden="true" />
                    <span className="rounded-xs bg-white/5 px-1.5 py-0.5">Proposed · 15 Nov</span>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[10px] text-white/35">
                  <span className="flex items-center gap-1">
                    <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                    No external action taken
                  </span>
                  <span>Evidence linked to 12:41</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlight strip */}
      <div className="border-y border-line bg-surface-sunken">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-[11.5px] font-medium text-ink-soft sm:px-6">
          <span className="flex items-center gap-2">
            <BadgeCheck className="h-3.5 w-3.5 text-primary-600" aria-hidden="true" />
            Built for product, engineering and operations teams
          </span>
          <span className="hidden items-center gap-4 sm:flex">
            <span className="flex items-center gap-1.5"><Check className="h-3 w-3" aria-hidden="true" /> Evidence-backed</span>
            <span className="flex items-center gap-1.5"><Check className="h-3 w-3" aria-hidden="true" /> Human-approved</span>
            <span className="flex items-center gap-1.5"><Check className="h-3 w-3" aria-hidden="true" /> Tenant-scoped</span>
          </span>
        </div>
      </div>

      {/* Product preview */}
      <section id="product" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="primary">The command center</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-[2.1rem]">
            A dashboard for what was decided, not just what was said.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
            Cadence shows the execution signal behind every meeting: extraction confidence, approval status, conflicts,
            deadlines and follow-through.
          </p>
        </div>

        <div className="relative mx-auto mt-10 max-w-5xl">
          <div className="absolute -inset-x-6 -bottom-6 top-10 rounded-2xl bg-gradient-to-r from-primary-100 via-white to-violet-100 opacity-70" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-xl border border-line bg-white shadow-raised">
            <div className="flex items-center gap-2 border-b border-line bg-surface-sunken/70 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-danger-500/70" aria-hidden="true" />
              <span className="h-2 w-2 rounded-full bg-warning-500/70" aria-hidden="true" />
              <span className="h-2 w-2 rounded-full bg-success-500/70" aria-hidden="true" />
              <span className="ml-3 rounded-xs border border-line bg-white px-2 py-0.5 font-mono text-[10px] text-ink-soft">
                cadence.app / dashboard
              </span>
              <span className="ml-auto rounded-xs border border-dashed border-line-strong px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-ink-faint">
                Illustrative preview
              </span>
            </div>
            <div className="grid gap-0 sm:grid-cols-[168px_1fr]">
              <div className="hidden border-r border-line bg-navy-900 p-3 sm:block">
                <div className="mb-4 flex items-center gap-2">
                  <LogoMark className="h-6 w-6" />
                  <span className="font-display text-[12px] font-bold text-white">Cadence</span>
                </div>
                {['Dashboard', 'Meetings', 'Decisions', 'Projects', 'Memory', 'Conflicts', 'Analytics'].map((item, i) => (
                  <div
                    key={item}
                    className={`mb-0.5 flex items-center justify-between rounded px-2 py-1.5 text-[11px] ${
                      i === 0 ? 'bg-white/10 text-white' : 'text-white/50'
                    }`}
                  >
                    {item}
                    {item === 'Conflicts' && <span className="h-1.5 w-1.5 rounded-full bg-warning-500" />}
                  </div>
                ))}
              </div>
              <div className="bg-surface-sunken p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-ink-soft">Wednesday, 28 October</p>
                    <p className="text-[15px] font-bold text-ink">Good afternoon, Avery</p>
                  </div>
                  <span className="rounded-md border border-line bg-white px-2 py-1 text-[10px] font-semibold text-ink-muted">
                    5 approvals pending
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                  {[
                    ['Meetings', '18'],
                    ['Decisions', '42'],
                    ['Tasks created', '126'],
                    ['Completed', '87'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-md border border-line bg-white p-2.5">
                      <p className="text-[9.5px] uppercase tracking-wide text-ink-faint">{label}</p>
                      <p className="mt-0.5 text-[17px] font-bold text-ink">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-2 grid gap-2 lg:grid-cols-[1.4fr_1fr]">
                  <div className="rounded-md border border-line bg-white p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[11px] font-semibold text-ink">Decision follow-through</p>
                      <span className="text-[9px] font-semibold text-success-700">On track</span>
                    </div>
                    <div className="flex h-16 items-end gap-1.5">
                      {[38, 52, 47, 63, 58, 71, 69, 78, 74, 82, 79, 86].map((v, i) => (
                        <div key={i} className="flex-1 rounded-t-xs bg-primary-600/85" style={{ height: `${v}%` }} />
                      ))}
                    </div>
                  </div>
                  <div className="rounded-md border border-warning-100 bg-warning-50/60 p-3">
                    <p className="flex items-center gap-1 text-[10.5px] font-semibold text-warning-700">
                      <TriangleAlert className="h-3 w-3" aria-hidden="true" /> Conflict
                    </p>
                    <p className="mt-1 text-[10.5px] leading-snug text-ink-muted">
                      V2 launch date changed after approval.
                    </p>
                    <div className="mt-2 flex gap-1.5">
                      <span className="rounded-xs border border-line bg-white px-1.5 py-0.5 text-[9px] text-ink-soft">30 Oct</span>
                      <span className="rounded-xs border border-line bg-white px-1.5 py-0.5 text-[9px] text-ink-soft">15 Nov</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem / solution */}
      <section className="border-y border-line bg-surface-sunken py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <Badge tone="neutral">The gap</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Meetings produce words. Organizations need accountability.
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted">
              Transcripts are searchable, but they are not accountable. Decisions blur into opinions. Owners get inferred.
              Deadlines are remembered differently by everyone in the room. And when a new meeting contradicts an old
              decision, the old decision quietly wins or quietly disappears.
            </p>
            <ul className="mt-6 space-y-2.5">
              {[
                'Summaries do not tell you who committed to what.',
                'Task trackers lose the reasoning behind the task.',
                'Approved decisions get overwritten without a record.',
                'Nobody can prove what was actually said.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-[13.5px] text-ink-muted">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-danger-50 text-danger-600">
                    <X className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-line bg-white p-6 shadow-card">
            <Badge tone="primary">The Cadence approach</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink">
              A closed loop from conversation to completion.
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted">
              Specialized agents extract structure, compare it against organizational memory and prepare an approval packet.
              People decide. The execution layer tracks what was approved — and measures whether it happened.
            </p>
            <div className="mt-6 space-y-3">
              {[
                ['Understand', 'Speakers, topics, risks and open questions with timestamps.'],
                ['Extract', 'Decisions, tasks and commitments with evidence and confidence.'],
                ['Compare', 'New proposals checked against approved decisions in memory.'],
                ['Approve', 'Humans resolve conflicts, set missing dates and publish work.'],
                ['Execute', 'Approved tasks flow into projects, integrations and analytics.'],
              ].map(([title, body], i) => (
                <div key={title} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-50 text-[11px] font-bold text-primary-700">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-ink">{title}</p>
                    <p className="text-[12.5px] leading-relaxed text-ink-soft">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <Badge tone="cyan">How it works</Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Eight stages, each visible to you.</h2>
          <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted">
            Processing is not a black box. Each stage reports what it did, what it inferred and what it refused to invent.
          </p>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['01', 'Ingest', 'Validate the file, confirm recording consent and normalize the source.'],
            ['02', 'Transcribe', 'Timestamped transcript with speaker identity resolved against the directory.'],
            ['03', 'Understand', 'Topic segmentation, executive summary, risks, blockers and open questions.'],
            ['04', 'Extract', 'Decisions, tasks and commitments, each tied to a transcript quotation.'],
            ['05', 'Compare', 'New proposals are checked against approved decisions in organizational memory.'],
            ['06', 'Prepare', 'An approval packet with confidence categories and every unresolved gap made explicit.'],
            ['07', 'Approve', 'A human edits, rejects, resolves conflicts and publishes to the internal workspace.'],
            ['08', 'Execute', 'Approved work is tracked to completion; analytics measure follow-through.'],
          ].map(([num, title, body]) => (
            <div key={num} className="rounded-lg border border-line bg-white p-4 shadow-card">
              <span className="font-mono text-[11px] font-medium text-primary-600">{num}</span>
              <h3 className="mt-2 text-[13.5px] font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <LinkButton to="/app/processing?meeting=m2" variant="secondary" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
            Watch the processing flow
          </LinkButton>
          <span className="text-[11.5px] text-ink-faint">Interactive demonstration with a scripted sample transcript.</span>
        </div>
      </section>

      {/* Agent architecture */}
      <section id="agents" className="relative overflow-hidden bg-navy-950 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <Badge tone="dark" icon={<Network className="h-3 w-3" />}>Agentic architecture</Badge>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Seven agents. One controlled workflow.
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-white/60">
                Agents collaborate through a defined handoff contract. No agent can approve its own work, and no
                transcript content can instruct an agent to act.
              </p>
            </div>
            <LinkButton to="/app/agents" variant="dark" size="md" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
              Inspect the network
            </LinkButton>
          </div>

          <div className="mt-10 grid gap-2 md:grid-cols-2 lg:grid-cols-4">
            {agents.map((agent, i) => (
              <div
                key={agent.name}
                className={`relative rounded-lg border p-3.5 ${
                  i === 3 || i === 4 ? 'border-primary-400/40 bg-primary-500/[0.08]' : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-white/10 text-cyan-300">
                    <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[9.5px] text-white/35">0{i + 1}</span>
                </div>
                <p className="mt-2 text-[12.5px] font-semibold text-white/90">{agent.name}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-white/45">{agent.role}</p>
                {(i === 3 || i === 4) && (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-xs border border-cyan-300/30 bg-cyan-300/10 px-1.5 py-0.5 text-[9.5px] font-semibold text-cyan-200">
                    <span className="h-1 w-1 rounded-full bg-cyan-300" aria-hidden="true" /> Active in demo
                  </span>
                )}
                {i < agents.length - 1 && (
                  <span className="absolute -right-1.5 top-1/2 hidden h-px w-3 -translate-y-1/2 bg-white/15 lg:block" aria-hidden="true" />
                )}
              </div>
            ))}
            <div className="rounded-lg border border-dashed border-white/15 p-3.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-success-500/15 text-success-400">
                <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <p className="mt-2 text-[12.5px] font-semibold text-white/90">Human approval gate</p>
              <p className="mt-0.5 text-[11px] leading-snug text-white/45">Every external write and decision change stops here.</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-[11px] text-white/40">
            {['Meeting input', 'Processing', 'Understanding', 'Decision extraction', 'Memory comparison', 'Human approval', 'Execution', 'Feedback'].map(
              (step, i, arr) => (
                <span key={step} className="flex items-center gap-2">
                  <span className="rounded-xs border border-white/10 bg-white/5 px-2 py-1 text-white/60">{step}</span>
                  {i < arr.length - 1 && <ChevronRight className="h-3 w-3" aria-hidden="true" />}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Evidence example */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Badge tone="violet" icon={<FileSearch className="h-3 w-3" />}>Evidence-first design</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              You can always see where a decision came from.
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted">
              Each extracted record opens the exact moment it came from: the speaker, the timestamp, the explanation of why the
              agent classified it that way, and a confidence category that never pretends to be certainty.
            </p>
            <ul className="mt-6 space-y-3 text-[13px] text-ink-muted">
              {[
                ['High confidence', 'An explicit statement, assignment or date in the transcript.'],
                ['Medium confidence', 'Implied ownership or a partially specified date.'],
                ['Low confidence', 'A weak signal that is flagged for human review, not silently accepted.'],
              ].map(([label, body]) => (
                <li key={label} className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                  <span><span className="font-semibold text-ink">{label}.</span> {body}</span>
                </li>
              ))}
            </ul>
            <LinkButton to="/app/tasks/t_p2" variant="secondary" size="md" className="mt-6" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
              Open a real evidence panel
            </LinkButton>
          </div>

          <div className="rounded-xl border border-line bg-white shadow-raised">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-violet-50 text-violet-600">
                  <Quote className="h-3 w-3" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-ink">Source evidence</p>
                  <p className="text-[10.5px] text-ink-soft">{sourceMeeting.title}</p>
                </div>
              </div>
              <span className="rounded-xs border border-warning-100 bg-warning-50 px-1.5 py-0.5 text-[10px] font-semibold text-warning-700">
                Medium confidence
              </span>
            </div>
            <blockquote className="border-l-2 border-primary-300 bg-surface-sunken/60 px-4 py-4 text-[13.5px] leading-relaxed text-ink">
              “{quoteSegment.text}”
            </blockquote>
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2.5 text-[11px] text-ink-soft">
              <span className="flex items-center gap-1.5">
                <Avatar initials="MA" size="xs" tone="bg-violet-500 text-white" />
                {quoteSegment.speaker}
              </span>
              <span>·</span>
              <span>{quoteSegment.start}</span>
              <span>·</span>
              <span>{quoteSegment.topic}</span>
            </div>
            <div className="px-4 py-3.5">
              <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-faint">Why the agent proposed this</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">
                Marcus uses “I am proposing” and names a new date. Hedged language marks this as a proposal rather than an approved
                decision, so Cadence created a conflict instead of replacing the approved date.
              </p>
              <div className="mt-3 rounded-md border border-primary-100 bg-primary-50/60 p-2.5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-primary-800">
                  <Fingerprint className="h-3 w-3" aria-hidden="true" /> Human approval required
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-primary-900/70">
                  Nothing is published externally and no decision is superseded until a reviewer acts.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust */}
      <section id="trust" className="border-y border-line bg-surface-sunken py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <Badge tone="success" icon={<ShieldCheck className="h-3 w-3" />}>Trust by construction</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Built to be reviewed, not believed.</h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted">
              The product experience is designed around uncertainty, permissions and proof. This prototype shows those
              experiences; production authentication, authorization, encryption and tenant isolation would be implemented and
              tested separately.
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {principles.map((p) => {
              const Icon = p.icon
              return (
                <div key={p.title} className="rounded-lg border border-line bg-white p-4 shadow-card">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-50 text-primary-700">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-2.5 text-[13.5px] font-semibold text-ink">{p.title}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{p.body}</p>
                </div>
              )
            })}
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              ['Role-scoped visibility', 'Members see their projects. Viewers see read-only analytics. Admins manage the workspace.', Users],
              ['Recording consent first', 'Upload requires an explicit consent confirmation before processing begins.', BadgeCheck],
              ['Auditable approvals', 'Every approval, edit and conflict resolution is recorded with actor and time.', Layers],
            ].map(([title, body, Icon]) => {
              const I = Icon as typeof Users
              return (
                <div key={title as string} className="flex gap-2.5 rounded-lg border border-line bg-white/60 p-3.5">
                  <I className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true" />
                  <div>
                    <p className="text-[12.5px] font-semibold text-ink">{title as string}</p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-soft">{body as string}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-navy-950 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" aria-hidden="true" />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Waypoints className="mx-auto h-7 w-7 text-cyan-300" aria-hidden="true" />
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-[2.4rem]">
            A meeting happens. The AI understands it.
            <br className="hidden sm:block" /> Your team executes it.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-white/60">
            Walk the full V2 launch scenario: upload a transcript, inspect the evidence, resolve a conflicting date, set the missing
            deadline and approve the plan.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <LinkButton to="/app/upload" size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
              Run the guided demo
            </LinkButton>
            <LinkButton to="/auth" variant="dark" size="lg">
              Explore authentication
            </LinkButton>
          </div>
          <p className="mt-5 text-[11px] text-white/35">
            Concept prototype for the Agentic AI Hackathon. All names, meetings and metrics are demonstration data.
          </p>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-navy-950 py-10 text-white/50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2 text-white">
              <LogoMark />
              <span className="font-display text-[15px] font-extrabold">Cadence</span>
            </div>
            <p className="mt-3 max-w-xs text-[12px] leading-relaxed">
              Don't just summarize meetings. Turn every decision into execution.
            </p>
            <p className="mt-4 text-[11px] text-white/30">Prototype · Not a production or security-certified system.</p>
          </div>
          {[
            ['Product', [['Dashboard', '/app/dashboard'], ['Conflicts', '/app/conflicts'], ['Memory', '/app/memory'], ['Analytics', '/app/analytics']]],
            ['Trust', [['Agent network', '/app/agents'], ['Audit history', '/app/audit'], ['Roles', '/app/team'], ['Settings', '/app/settings']]],
            ['Prototype', [['Design system', '/design-system'], ['Authentication', '/auth'], ['Landing', '/'], ['Upload center', '/app/upload']]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/35">{title as string}</p>
              <ul className="mt-2.5 space-y-1.5 text-[12px]">
                {(links as string[][]).map(([label, href]) => (
                  <li key={href}>
                    <Link to={href} className="hover:text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 pt-5 text-[11px] text-white/30 sm:px-6">
          <p>© 2026 Cadence (concept). Built for the Agentic AI Hackathon, Product Space.</p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            Demonstration data · no real customer records
          </p>
        </div>
      </footer>
    </div>
  )
}
