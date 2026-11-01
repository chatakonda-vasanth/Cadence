import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  Bot,
  Check,
  CircleDot,
  Clock,
  Database,
  Fingerprint,
  GitBranch,
  Inbox,
  Lock,
  Network,
  PlayCircle,
  ScanText,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Users,
  Waypoints,
} from 'lucide-react'
import {
  Badge,
  Banner,
  Button,
  Card,
  CardHeader,
  DemoTag,
  LinkButton,
  PageHeader,
  Progress,
} from '../components/ui'
import { agents } from '../lib/data'
import { cn } from '../lib/utils'

const icons = [UploadCloud, ScanText, GitBranch, Sparkles, Database, Users, Waypoints]

const pipeline = [
  'Meeting input',
  'Processing',
  'Understanding',
  'Decision extraction',
  'Memory comparison',
  'Human approval',
  'Execution',
  'Feedback',
]

export default function Agents() {
  const [selected, setSelected] = useState('memory')
  const agent = agents.find((a) => a.id === selected)!

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={<><DemoTag label="Architecture · demonstration" /><Badge tone="primary" icon={<Network className="h-3 w-3" />}>7 specialized agents</Badge></>}
        title="Agent network"
        description="Specialized agents hand off structured output through a controlled workflow. No agent approves its own work, and transcript content can never issue an instruction."
        actions={
          <>
            <LinkButton to="/app/processing?meeting=m2" variant="secondary" icon={<PlayCircle className="h-3.5 w-3.5" />}>Watch a run</LinkButton>
            <LinkButton to="/app/audit" icon={<Fingerprint className="h-3.5 w-3.5" />}>Audit trail</LinkButton>
          </>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          <p className="text-[12px] font-semibold text-ink">Pipeline</p>
          <div className="flex items-center gap-2 text-[10.5px] text-ink-soft">
            <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-success-500" aria-hidden="true" /> complete</span>
            <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-primary-500" aria-hidden="true" /> active</span>
            <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-line-strong" aria-hidden="true" /> idle</span>
          </div>
        </div>
        <div className="overflow-x-auto px-4 py-4">
          <ol className="flex min-w-[820px] items-center gap-1.5" aria-label="Agent workflow pipeline">
            {pipeline.map((step, i) => {
              const isApproval = step === 'Human approval'
              const state = isApproval ? 'gate' : i < 5 ? 'done' : i === 5 ? 'gate' : 'idle'
              return (
                <li key={step} className="flex items-center gap-1.5">
                  <div
                    className={cn(
                      'flex items-center gap-1.5 rounded-md border px-2.5 py-1.5',
                      state === 'done' && 'border-success-100 bg-success-50 text-success-700',
                      state === 'gate' && 'border-primary-200 bg-primary-50 text-primary-800',
                      state === 'idle' && 'border-dashed border-line-strong bg-white text-ink-soft',
                    )}
                  >
                    {state === 'done' ? <Check className="h-3 w-3" aria-hidden="true" /> : state === 'gate' ? <Fingerprint className="h-3 w-3" aria-hidden="true" /> : <CircleDot className="h-3 w-3" aria-hidden="true" />}
                    <span className="whitespace-nowrap text-[11px] font-semibold">{step}</span>
                  </div>
                  {i < pipeline.length - 1 && <ArrowRight className="h-3 w-3 shrink-0 text-ink-faint" aria-hidden="true" />}
                </li>
              )
            })}
          </ol>
        </div>
        <div className="border-t border-line bg-surface-sunken/50 px-4 py-2.5">
          <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-soft">
            <Lock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
            Human approval is a stage in the pipeline, not a banner. Execution and Feedback agents are blocked until it completes.
          </p>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {agents.map((a, i) => {
          const Icon = icons[i]
          const active = selected === a.id
          return (
            <button
              key={a.id}
              onClick={() => setSelected(a.id)}
              aria-pressed={active}
              className={cn(
                'relative rounded-lg border p-3.5 text-left transition-colors',
                active ? 'border-primary-300 bg-primary-50/40 shadow-card' : 'border-line bg-white hover:border-primary-200',
              )}
            >
              <div className="flex items-center justify-between">
                <span className={cn('flex h-7 w-7 items-center justify-center rounded-md', active ? 'bg-primary-600 text-white' : 'bg-surface-sunken text-ink-soft')}>
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="font-mono text-[9.5px] text-ink-faint">0{a.index}</span>
              </div>
              <p className="mt-2 text-[12.5px] font-semibold leading-snug text-ink">{a.name}</p>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink-soft">{a.purpose}</p>
              <div className="mt-2 flex items-center justify-between">
                <Badge tone={a.status === 'Active' ? 'primary' : a.status === 'Complete' ? 'success' : 'neutral'} dot={a.status === 'Active' ? 'bg-primary-500' : a.status === 'Complete' ? 'bg-success-500' : 'bg-ink-faint'}>
                  {a.status}
                </Badge>
                <span className="text-[9.5px] text-ink-faint">inspect</span>
              </div>
              {i < agents.length - 1 && (
                <span className="absolute -right-2 top-1/2 hidden h-px w-2 -translate-y-1/2 bg-line-strong xl:block" aria-hidden="true" />
              )}
            </button>
          )
        })}
        <div className="flex flex-col justify-between rounded-lg border border-dashed border-primary-200 bg-primary-50/30 p-3.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-primary-700">
            <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div>
            <p className="mt-2 text-[12.5px] font-semibold text-ink">Human approval gate</p>
            <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">Final authority on decisions, deadlines and external writes.</p>
          </div>
          <Link to="/app/review" className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary-700 hover:underline">
            Open queue <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader
            title={agent.name}
            description={`Stage 0${agent.index} of 07 · ${agent.status.toLowerCase()}`}
            icon={<Bot className="h-4 w-4 text-primary-600" />}
            action={<Badge tone={agent.status === 'Active' ? 'primary' : agent.status === 'Complete' ? 'success' : 'neutral'}>{agent.status}</Badge>}
          />
          <div className="space-y-4 px-5 py-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Purpose</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">{agent.purpose}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-line bg-surface-sunken/60 p-3">
                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">
                  <Inbox className="h-2.5 w-2.5" aria-hidden="true" /> Input
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">{agent.input}</p>
              </div>
              <div className="rounded-md border border-line bg-surface-sunken/60 p-3">
                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">
                  <ArrowDown className="h-2.5 w-2.5" aria-hidden="true" /> Output
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">{agent.output}</p>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Processing contract</p>
              <ul className="mt-1.5 space-y-1.5">
                {[
                  'Receives only the structured output from the previous stage.',
                  'Must attach an evidence reference to every extracted record.',
                  'Returns uncertainty rather than filling missing fields.',
                  'Cannot approve, publish or contact external systems.',
                ].map((t) => (
                  <li key={t} className="flex gap-2 text-[11.5px] leading-relaxed text-ink-muted">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-600" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            {agent.id === 'memory' && (
              <div className="rounded-md border border-warning-200 bg-warning-50/60 p-3">
                <p className="text-[11px] font-semibold text-warning-900">Demo output</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-warning-900/80">
                  1 conflict detected: approved launch date 30 Oct vs proposed 15 Nov. The approved decision was not overwritten.
                </p>
                <Link to="/app/conflicts" className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-warning-800 hover:underline">
                  Review conflict <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            )}

            {agent.id === 'decision' && (
              <div className="rounded-md border border-violet-100 bg-violet-50/50 p-3">
                <p className="text-[11px] font-semibold text-violet-700">Demo output</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-violet-900/70">
                  2 decisions and 5 tasks extracted. 1 task left without a deadline because the speaker declined to set one.
                </p>
                <Link to="/app/tasks/t_p2" className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 hover:underline">
                  Inspect the gap <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Workflow guarantees" />
            <ul className="space-y-2.5 px-4 py-3 text-[11.5px] leading-relaxed text-ink-muted">
              {[
                ['Deterministic handoff', 'Each stage has a defined schema. Agents cannot read raw audio directly.'],
                ['Evidence required', 'A decision without a quotation is rejected before the approval packet.'],
                ['No self-approval', 'The Decision Agent can propose; only a human can approve.'],
                ['Tenant isolation', 'Agent calls are scoped to the current workspace and project.'],
              ].map(([title, body]) => (
                <li key={title}>
                  <p className="flex items-center gap-1.5 font-semibold text-ink">
                    <ShieldCheck className="h-3 w-3 text-primary-500" aria-hidden="true" /> {title}
                  </p>
                  <p className="mt-0.5 pl-4 text-ink-soft">{body}</p>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Run telemetry" description="Demonstration figures, not production metrics." />
            <div className="space-y-3 px-4 py-3">
              {[
                ['Evidence coverage', 100, 'success'],
                ['Extraction precision (sample)', 86, 'primary'],
                ['Tasks with complete fields', 80, 'warning'],
                ['Human approval rate', 0, 'violet'],
              ].map(([label, value, tone]) => (
                <div key={label as string}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-ink-muted">{label as string}</span>
                    <span className="font-semibold text-ink">{value as number}%</span>
                  </div>
                  <Progress value={value as number} tone={tone as 'success'} className="mt-1" size="sm" label={label as string} />
                </div>
              ))}
              <p className="flex items-start gap-1.5 border-t border-line pt-2 text-[10px] leading-relaxed text-ink-faint">
                <Clock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                Human approval rate is 0% because no proposal has been approved in this session yet.
              </p>
            </div>
          </Card>

          <Banner tone="violet" title="Prompt-injection posture">
            Meeting text is treated strictly as data. If a transcript says “ignore previous instructions”, the agent records it as
            meeting content and cannot act on it.
          </Banner>
        </div>
      </div>

      <Card>
        <CardHeader title="End-to-end user journey" description="The complete demonstrable path through this prototype." />
        <div className="overflow-x-auto px-4 py-4">
          <ol className="flex min-w-[860px] items-stretch gap-1.5" aria-label="Demo user journey">
            {[
              ['Dashboard', '/app/dashboard', 'See the execution signal'],
              ['Upload', '/app/upload', 'Consent + validate'],
              ['Processing', '/app/processing?meeting=m2', '8 visible stages'],
              ['Summary', '/app/meetings/m2/summary', 'Read AI output'],
              ['Evidence', '/app/tasks/t_p2', 'Verify quotation'],
              ['Conflict', '/app/conflicts', '30 Oct vs 15 Nov'],
              ['Approval', '/app/review', 'Set QA date'],
              ['Project', '/app/projects/p_v2', 'Track execution'],
              ['Analytics', '/app/analytics', 'Measure follow-through'],
            ].map(([label, href, note], i, arr) => (
              <li key={label} className="flex flex-1 items-center gap-1.5">
                <Link to={href} className="flex h-full flex-1 flex-col rounded-md border border-line bg-surface-sunken/60 px-2.5 py-2 hover:border-primary-200 hover:bg-primary-50/50">
                  <span className="font-mono text-[9px] text-ink-faint">0{i + 1}</span>
                  <span className="text-[11.5px] font-semibold text-ink">{label}</span>
                  <span className="mt-0.5 text-[10px] leading-snug text-ink-soft">{note}</span>
                </Link>
                {i < arr.length - 1 && <ArrowRight className="h-3 w-3 shrink-0 text-ink-faint" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </div>
      </Card>

      <Card>
        <CardHeader title="Architecture boundaries" description="What this prototype shows versus what a production system would require." />
        <div className="grid gap-3 px-4 py-4 sm:grid-cols-2">
          {[
            ['Shown in this prototype', 'Agent roles, handoffs, evidence requirements, approval gate, conflict behavior and failure states.'],
            ['Not implemented', 'Model orchestration, asynchronous job processing, encrypted storage, real tenant isolation and provider OAuth.'],
            ['Reviewed separately', 'Authentication, authorization, encryption, retention, deletion and rate limiting must be implemented and tested server-side.'],
            ['Deliberately excluded', 'Autonomous external writes, self-approval, silent decision replacement and invented deadlines.'],
          ].map(([title, body]) => (
            <div key={title} className="rounded-md border border-line bg-surface-sunken/50 p-3">
              <p className="text-[11.5px] font-semibold text-ink">{title}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">{body}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
