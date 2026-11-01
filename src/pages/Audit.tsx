import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, Bot, Download, Filter, History, Plug, Search, ShieldCheck, UserRound } from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  DemoTag,
  EmptyState,
  PageHeader,
  SearchInput,
  Select,
  Table,
  Td,
  Th,
} from '../components/ui'
import { useApp } from '../lib/store'
import { downloadText, fmtDateTime, relativeTime } from '../lib/utils'

const categoryTone: Record<string, 'primary' | 'violet' | 'success' | 'warning' | 'danger' | 'neutral'> = {
  Approval: 'success',
  Task: 'primary',
  Decision: 'violet',
  Integration: 'primary',
  Security: 'warning',
  Workspace: 'neutral',
}

export default function Audit() {
  const { audit } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [source, setSource] = useState('all')

  const filtered = audit.filter((a) => {
    const q = query.toLowerCase()
    return (
      (!q || `${a.actor} ${a.action} ${a.resource} ${a.detail}`.toLowerCase().includes(q)) &&
      (category === 'all' || a.category === category) &&
      (source === 'all' || a.source === source)
    )
  })

  const exportLog = () => {
    downloadText(
      'cadence-audit-log.csv',
      ['time,actor,action,resource,category,source,detail', ...filtered.map((a) => [a.time, a.actor, a.action, a.resource, a.category, a.source, `"${a.detail}"`].join(','))].join('\n'),
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={<><DemoTag /><span className="text-caption text-ink-soft">{audit.length} events in this session</span></>}
        title="Audit history"
        description="Who did what, when, and to which record. Approval actions, integration activity and security events share one timeline."
        actions={<Button variant="secondary" onClick={exportLog} icon={<Download className="h-3.5 w-3.5" />}>Export log</Button>}
      />

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: 'Approval events', value: audit.filter((a) => a.category === 'Approval').length, note: 'Human decisions' },
          { label: 'Agent events', value: audit.filter((a) => a.source === 'Agent').length, note: 'Extraction & detection' },
          { label: 'Integration events', value: audit.filter((a) => a.category === 'Integration').length, note: 'Connection changes' },
          { label: 'Security events', value: audit.filter((a) => a.category === 'Security').length, note: 'Roles, sessions' },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-soft">{s.label}</p>
            <p className="mt-1 text-[22px] font-bold leading-none text-ink">{s.value}</p>
            <p className="mt-1.5 text-[11px] text-ink-soft">{s.note}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex flex-col gap-2 border-b border-line p-3 sm:flex-row sm:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Search actor, action, resource…" className="sm:flex-1" />
          <div className="flex items-center gap-2">
            <Select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)} className="w-40">
              <option value="all">All categories</option>
              {['Approval', 'Task', 'Decision', 'Integration', 'Security', 'Workspace'].map((c) => <option key={c}>{c}</option>)}
            </Select>
            <Select aria-label="Filter by source" value={source} onChange={(e) => setSource(e.target.value)} className="w-36">
              <option value="all">All sources</option>
              <option value="UI">UI</option>
              <option value="Agent">Agent</option>
              <option value="Integration">Integration</option>
            </Select>
          </div>
        </div>
        <div className="flex items-center justify-between px-4 py-2 text-[10.5px] text-ink-soft">
          <span className="flex items-center gap-1"><Filter className="h-3 w-3" aria-hidden="true" />{filtered.length} events</span>
          <span>Newest first · demonstration clock</span>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={<Search className="h-4 w-4" />} title="No events match" description="Try a different search term or clear the filters." />
        ) : (
          <Table label="Audit history">
            <thead>
              <tr>
                <Th>Time</Th>
                <Th>Actor</Th>
                <Th>Action</Th>
                <Th className="hidden md:table-cell">Resource</Th>
                <Th className="hidden lg:table-cell">Category</Th>
                <Th className="hidden xl:table-cell">Source</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-surface-sunken/60">
                  <Td className="whitespace-nowrap">
                    <p className="text-[12px] text-ink">{fmtDateTime(a.time)}</p>
                    <p className="text-[10px] text-ink-faint">{relativeTime(a.time)}</p>
                  </Td>
                  <Td>
                    <span className="flex items-center gap-1.5">
                      {a.source === 'Agent' ? (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-50 text-violet-600"><Bot className="h-3 w-3" aria-hidden="true" /></span>
                      ) : a.source === 'Integration' ? (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-50 text-primary-700"><Plug className="h-3 w-3" aria-hidden="true" /></span>
                      ) : (
                        <Avatar initials={a.actor.split(' ').map((n) => n[0]).join('')} size="xs" tone="bg-slate-600 text-white" />
                      )}
                      <span className="text-[12px] font-medium text-ink">{a.actor}</span>
                    </span>
                  </Td>
                  <Td>
                    <p className="text-[12px] font-medium text-ink">{a.action}</p>
                    <p className="max-w-[420px] text-[10.5px] leading-relaxed text-ink-soft">{a.detail}</p>
                  </Td>
                  <Td className="hidden md:table-cell max-w-[180px]">
                    <span className="truncate text-[11.5px]">{a.resource}</span>
                  </Td>
                  <Td className="hidden lg:table-cell"><Badge tone={categoryTone[a.category]}>{a.category}</Badge></Td>
                  <Td className="hidden xl:table-cell">
                    <span className="flex items-center gap-1 text-[11px] text-ink-soft">
                      {a.source === 'Agent' ? <Bot className="h-2.5 w-2.5" aria-hidden="true" /> : a.source === 'Integration' ? <Plug className="h-2.5 w-2.5" aria-hidden="true" /> : <UserRound className="h-2.5 w-2.5" aria-hidden="true" />}
                      {a.source}
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-2.5 text-[10.5px] text-ink-faint">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          Audit entries are immutable in a production system. This demonstration log is held in memory and resets on refresh.
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Approval history" description="Decisions and tasks that passed the human gate." icon={<Activity className="h-4 w-4 text-ink-soft" />} />
          <ul className="divide-y divide-line">
            {audit.filter((a) => a.category === 'Approval').slice(0, 5).map((a) => (
              <li key={a.id} className="flex items-start gap-2.5 px-4 py-2.5">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-success-500" aria-hidden="true" />
                <div>
                  <p className="text-[12px] text-ink"><span className="font-semibold">{a.actor}</span> {a.action.toLowerCase()}</p>
                  <p className="text-[10.5px] text-ink-soft">{a.resource} · {fmtDateTime(a.time)}</p>
                </div>
              </li>
            ))}
            {audit.filter((a) => a.category === 'Approval').length === 0 && (
              <li><EmptyState compact title="No approvals yet" description="Approve a task to see the event here." /></li>
            )}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Integration activity" description="Connection, revocation and sync events." icon={<Plug className="h-4 w-4 text-ink-soft" />} />
          <ul className="divide-y divide-line">
            {audit.filter((a) => a.category === 'Integration').map((a) => (
              <li key={a.id} className="px-4 py-2.5">
                <p className="text-[12px] text-ink"><span className="font-semibold">{a.actor}</span> {a.action.toLowerCase()}</p>
                <p className="text-[10.5px] text-ink-soft">{a.resource} · {fmtDateTime(a.time)}</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-faint">{a.detail}</p>
              </li>
            ))}
            {audit.filter((a) => a.category === 'Integration').length === 0 && (
              <li><EmptyState compact title="No integration events" description="Connect an integration to create an audit event." /></li>
            )}
          </ul>
          <div className="border-t border-line px-4 py-2.5">
            <Link to="/app/integrations" className="flex items-center justify-between text-[11px] font-semibold text-primary-700 hover:underline">
              Manage integrations <History className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
