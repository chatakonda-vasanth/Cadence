import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Filter, Search, UploadCloud } from 'lucide-react'
import { AvatarGroup, Badge, Card, DemoTag, EmptyState, LinkButton, PageHeader, SearchInput, Select, Tabs } from '../components/ui'
import { meetings, memberById, projectById } from '../lib/data'
import { fmtDate, fmtShort } from '../lib/utils'
import { useApp } from '../lib/store'

export default function Meetings() {
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('all')
  const [project, setProject] = useState('all')
  const { tasks, decisions } = useApp()

  const filtered = meetings.filter((m) => {
    const matchesQuery = `${m.title} ${m.summary.executive} ${m.summary.topics.join(' ')}`.toLowerCase().includes(query.toLowerCase())
    const matchesTab = tab === 'all' || (tab === 'review' ? m.status === 'Needs review' : tab === 'ready' ? m.status === 'Ready' : true)
    const matchesProject = project === 'all' || m.projectId === project
    return matchesQuery && matchesTab && matchesProject
  })

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={<><DemoTag /><span className="text-caption text-ink-soft">Demonstration meeting library</span></>}
        title="Meetings"
        description="Every processed conversation, the decisions it produced and the execution it created."
        actions={
          <>
            <LinkButton to="/app/upload" icon={<UploadCloud className="h-3.5 w-3.5" />}>Upload meeting</LinkButton>
          </>
        }
      />

      <Card className="p-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Search meeting titles, topics, summaries…" className="sm:flex-1" />
          <div className="flex items-center gap-2">
            <Select aria-label="Filter by project" value={project} onChange={(e) => setProject(e.target.value)} className="w-full sm:w-48">
              <option value="all">All projects</option>
              <option value="p_v2">V2 Product Launch</option>
              <option value="p_helio">Helio Workspace Migration</option>
              <option value="p_hiring">Q4 Hiring Plan</option>
            </Select>
            <span className="hidden items-center gap-1 rounded-md border border-line px-2 py-1.5 text-[11px] text-ink-soft sm:flex">
              <Filter className="h-3 w-3" aria-hidden="true" />
              {filtered.length} results
            </span>
          </div>
        </div>
        <div className="mt-2">
          <Tabs
            size="sm"
            ariaLabel="Meeting status"
            active={tab}
            onChange={setTab}
            items={[
              { id: 'all', label: 'All meetings', count: meetings.length },
              { id: 'review', label: 'Needs review', count: meetings.filter((m) => m.status === 'Needs review').length },
              { id: 'ready', label: 'Ready', count: meetings.filter((m) => m.status === 'Ready').length },
            ]}
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Search className="h-4 w-4" />}
            title="No meetings match that filter"
            description="Try a different search term or clear the project filter."
            action={<LinkButton to="/app/upload" size="sm" variant="secondary">Upload a meeting</LinkButton>}
          />
        </Card>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((m) => {
            const people = m.participants.map((p) => memberById(p)!).filter(Boolean)
            const taskCount = tasks.filter((t) => t.meetingId === m.id).length
            const decisionCount = decisions.filter((d) => d.meetingId === m.id).length
            return (
              <Card key={m.id} className="group p-4 transition-shadow hover:shadow-raised">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-faint">
                      {projectById(m.projectId)?.name}
                    </p>
                    <Link to={`/app/meetings/${m.id}`} className="mt-1 block text-[14px] font-semibold leading-snug text-ink group-hover:text-primary-700">
                      {m.title}
                    </Link>
                  </div>
                  <Badge tone={m.status === 'Needs review' ? 'warning' : 'success'} dot={m.status === 'Needs review' ? 'bg-warning-500' : 'bg-success-500'}>
                    {m.status}
                  </Badge>
                </div>

                <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-ink-muted">{m.summary.executive}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-ink-soft">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="h-3 w-3" aria-hidden="true" />
                    {fmtDate(m.date)}
                  </span>
                  <span>{m.duration}</span>
                  <span>{m.fileType} · {m.source.split('· ')[1]}</span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <div className="flex items-center gap-3">
                    <AvatarGroup people={people.map((p) => ({ initials: p.initials, name: p.name, tone: p.tone }))} max={4} />
                    <span className="text-[11px] text-ink-soft">
                      {decisionCount} decisions · {taskCount} tasks
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to={`/app/meetings/${m.id}/summary`} className="text-[11.5px] font-semibold text-ink-soft hover:text-ink">
                      Summary
                    </Link>
                    <Link
                      to={`/app/meetings/${m.id}`}
                      className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary-700 hover:underline"
                    >
                      Open <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <p className="text-[11px] text-ink-faint">
        Showing meetings from {fmtShort('2026-10-01')} to {fmtShort('2026-10-28')} · demonstration data only.
      </p>
    </div>
  )
}
