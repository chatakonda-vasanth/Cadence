import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Check,
  Columns3,
  Filter,
  GripVertical,
  List,
  Plus,
  Search,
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
  DemoTag,
  EmptyState,
  Field,
  Input,
  LinkButton,
  Modal,
  PageHeader,
  PriorityBadge,
  SearchInput,
  Select,
  StatusBadge,
  Table,
  Tabs,
  Td,
  Textarea,
  Th,
  Tooltip,
} from '../components/ui'
import { useApp } from '../lib/store'
import { members, projects as seedProjects } from '../lib/data'
import type { Priority, TaskStatus } from '../lib/types'
import { cn, daysUntil, deadlineLabel, fmtDate, fmtShort, similarity, statusStyles } from '../lib/utils'

const columns: TaskStatus[] = ['Backlog', 'To Do', 'In Progress', 'In Review', 'Completed']

export default function Tasks() {
  const { tasks, setTaskStatus, createTask, toast } = useApp()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') ?? 'list'
  const [query, setQuery] = useState('')
  const [project, setProject] = useState(params.get('project') ?? 'all')
  const [owner, setOwner] = useState('all')
  const [priority, setPriority] = useState('all')
  const [overdueOnly, setOverdueOnly] = useState(params.get('filter') === 'overdue')
  const [createOpen, setCreateOpen] = useState(false)
  const [dragId, setDragId] = useState<string | null>(null)
  const [draft, setDraft] = useState({
    title: '',
    description: '',
    ownerId: 'u_avery',
    deadline: '',
    priority: 'Medium' as Priority,
    projectId: 'p_v2',
  })
  const [created, setCreated] = useState(false)

  const setView = (v: string) => {
    const next = new URLSearchParams(params)
    next.set('view', v)
    setParams(next, { replace: true })
  }

  const approvedTasks = tasks.filter((t) => t.approval !== 'proposed' && t.approval !== 'rejected')
  const proposedCount = tasks.filter((t) => t.approval === 'proposed').length

  const filtered = useMemo(
    () =>
      approvedTasks.filter((t) => {
        const q = query.toLowerCase()
        return (
          (!q || `${t.title} ${t.description}`.toLowerCase().includes(q)) &&
          (project === 'all' || t.projectId === project) &&
          (owner === 'all' || t.ownerId === owner) &&
          (priority === 'all' || t.priority === priority) &&
          (!overdueOnly || (daysUntil(t.deadline) ?? 0) < 0)
        )
      }),
    [approvedTasks, query, project, owner, priority, overdueOnly],
  )

  const duplicate = tasks.find((t) => similarity(t.title, draft.title) > 0.55)

  const submitTask = () => {
    if (!draft.title.trim()) return
    const task = createTask({
      ...draft,
      deadline: draft.deadline || null,
      approval: 'approved',
      confidence: 'High',
      evidenceId: '',
      status: 'Backlog',
    })
    setCreated(true)
    setCreateOpen(false)
    toast({ tone: 'success', title: 'Task created', description: 'Manually created tasks carry no transcript evidence.' })
    setDraft({ title: '', description: '', ownerId: 'u_avery', deadline: '', priority: 'Medium', projectId: 'p_v2' })
    window.setTimeout(() => setCreated(false), 4000)
    return task
  }

  const moveTask = (id: string, status: TaskStatus) => {
    const task = tasks.find((t) => t.id === id)
    if (!task || task.status === status) return
    setTaskStatus(id, status)
    toast({ tone: 'success', title: 'Status updated', description: `${task.title} → ${status}` })
  }

  // Calendar grid for October 2026 (demo month)
  const calendarDays = useMemo(() => {
    const year = 2026
    const month = 9 // October (0-indexed)
    const first = new Date(Date.UTC(year, month, 1))
    const startWeekday = first.getUTCDay()
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
    const cells: { date: string | null; day?: number }[] = []
    for (let i = 0; i < startWeekday; i++) cells.push({ date: null })
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ date: `2026-10-${String(d).padStart(2, '0')}`, day: d })
    }
    return cells
  }, [])

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <>
            <DemoTag />
            <span className="text-caption text-ink-soft">
              {approvedTasks.filter((t) => t.status !== 'Completed').length} open · {approvedTasks.filter((t) => t.status === 'Completed').length} completed
            </span>
          </>
        }
        title="Tasks"
        description="Approved work across your projects, with owner, deadline, priority and dependencies. Proposed AI tasks stay out of the board until a human approves them."
        actions={
          <>
            <LinkButton to="/app/review" variant="secondary" icon={<Sparkles className="h-3.5 w-3.5" />}>
              Review proposals
            </LinkButton>
            <Button onClick={() => setCreateOpen(true)} icon={<Plus className="h-3.5 w-3.5" />}>New task</Button>
          </>
        }
      />

      {proposedCount > 0 && (
        <Banner
          tone="violet"
          title={`${proposedCount} proposed tasks are not on the board`}
          action={<LinkButton to="/app/review" size="sm" variant="secondary">Open queue</LinkButton>}
        >
          They remain invisible to execution until a human approves them. This prevents unreviewed AI work from being picked up as
          real commitments.
        </Banner>
      )}

      {created && (
        <Banner tone="success" title="Task created manually">
          It has no source transcript, so it is labelled manual and will not claim extracted evidence.
        </Banner>
      )}

      <Card className="p-3">
        <div className="flex flex-col gap-2 xl:flex-row xl:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Search tasks…" className="xl:w-64" />
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <Select aria-label="Filter by project" value={project} onChange={(e) => setProject(e.target.value)} className="w-[calc(50%-4px)] sm:w-44">
              <option value="all">All projects</option>
              {seedProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
            <Select aria-label="Filter by owner" value={owner} onChange={(e) => setOwner(e.target.value)} className="w-[calc(50%-4px)] sm:w-40">
              <option value="all">All owners</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
            <Select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)} className="w-[calc(50%-4px)] sm:w-36">
              <option value="all">All priorities</option>
              {['Urgent', 'High', 'Medium', 'Low'].map((p) => <option key={p}>{p}</option>)}
            </Select>
            <button
              onClick={() => setOverdueOnly((v) => !v)}
              aria-pressed={overdueOnly}
              className={cn(
                'flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium',
                overdueOnly ? 'border-danger-200 bg-danger-50 text-danger-700' : 'border-line-strong bg-white text-ink-soft hover:bg-surface-sunken',
              )}
            >
              <TriangleAlert className="h-3 w-3" aria-hidden="true" /> Overdue only
            </button>
          </div>
          <div className="flex items-center gap-1 rounded-md border border-line bg-surface-sunken p-0.5">
            {[
              { id: 'list', icon: List, label: 'List view' },
              { id: 'kanban', icon: Columns3, label: 'Kanban view' },
              { id: 'calendar', icon: CalendarDays, label: 'Calendar view' },
            ].map((v) => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                aria-label={v.label}
                aria-pressed={view === v.id}
                className={cn(
                  'flex h-7 w-8 items-center justify-center rounded-sm transition-colors',
                  view === v.id ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink',
                )}
              >
                <v.icon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-ink-faint">
          <Filter className="h-2.5 w-2.5" aria-hidden="true" /> {filtered.length} tasks · filters apply to all views · demonstration data
        </p>
      </Card>

      {view === 'list' && (
        <Card>
          <Table label="Tasks list">
            <thead>
              <tr>
                <Th>Task</Th>
                <Th className="hidden md:table-cell">Owner</Th>
                <Th>Deadline</Th>
                <Th className="hidden sm:table-cell">Priority</Th>
                <Th>Status</Th>
                <Th className="hidden lg:table-cell">Source</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => {
                const ownerMember = members.find((m) => m.id === t.ownerId)
                const days = daysUntil(t.deadline)
                const overdue = t.status !== 'Completed' && days !== null && days < 0
                return (
                  <tr key={t.id} className="hover:bg-surface-sunken/60">
                    <Td className="max-w-[360px]">
                      <Link to={`/app/tasks/${t.id}`} className="block text-[12.5px] font-semibold text-ink hover:text-primary-700">
                        {t.title}
                      </Link>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[10.5px] text-ink-soft">
                        {seedProjects.find((p) => p.id === t.projectId)?.name}
                        {t.approval === 'edited' && <Badge tone="primary">Edited</Badge>}
                        {overdue && <Badge tone="danger">Overdue</Badge>}
                      </p>
                    </Td>
                    <Td className="hidden md:table-cell">
                      <span className="flex items-center gap-1.5">
                        <Avatar initials={ownerMember?.initials ?? ''} tone={ownerMember?.tone} size="xs" />
                        <span className="text-[12px]">{ownerMember?.name}</span>
                      </span>
                    </Td>
                    <Td>
                      <span className={cn('text-[12px]', overdue && 'font-semibold text-danger-600')}>{t.deadline ? fmtDate(t.deadline) : '—'}</span>
                      <p className={cn('text-[10px]', overdue ? 'text-danger-600' : 'text-ink-faint')}>{t.deadline ? deadlineLabel(t.deadline) : 'No date'}</p>
                    </Td>
                    <Td className="hidden sm:table-cell"><PriorityBadge priority={t.priority} /></Td>
                    <Td>
                      <Select
                        aria-label={`Status for ${t.title}`}
                        value={t.status}
                        onChange={(e) => moveTask(t.id, e.target.value as TaskStatus)}
                        className="h-7 w-[122px] text-[11.5px]"
                      >
                        {columns.map((c) => <option key={c}>{c}</option>)}
                      </Select>
                    </Td>
                    <Td className="hidden lg:table-cell">
                      <Link to={`/app/tasks/${t.id}`} className="text-[11px] font-medium text-primary-700 hover:underline">
                        {t.evidenceId ? `Evidence ${t.evidenceId.toUpperCase()}` : 'Manual task'}
                      </Link>
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </Table>
          {filtered.length === 0 && (
            <EmptyState icon={<Search className="h-4 w-4" />} title="No tasks match these filters" description="Adjust the owner, project or priority filter." action={<Button size="sm" variant="secondary" onClick={() => { setQuery(''); setOwner('all'); setPriority('all'); setProject('all'); setOverdueOnly(false) }}>Clear filters</Button>} />
          )}
        </Card>
      )}

      {view === 'kanban' && (
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[900px] grid-cols-5 gap-2">
            {columns.map((col) => {
              const colTasks = filtered.filter((t) => t.status === col)
              return (
                <div
                  key={col}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragId) moveTask(dragId, col)
                    setDragId(null)
                  }}
                  className="flex min-h-[320px] flex-col rounded-lg border border-line bg-surface-sunken/60"
                >
                  <div className="flex items-center justify-between border-b border-line px-2.5 py-2">
                    <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
                      <span className={cn('h-1.5 w-1.5 rounded-full', statusStyles[col].dot)} aria-hidden="true" />
                      {col}
                    </span>
                    <span className="rounded-xs bg-white px-1.5 text-[10px] font-semibold text-ink-soft">{colTasks.length}</span>
                  </div>
                  <ul className="flex-1 space-y-1.5 p-1.5">
                    {colTasks.map((t) => {
                      const days = daysUntil(t.deadline)
                      const overdue = t.status !== 'Completed' && days !== null && days < 0
                      return (
                        <li
                          key={t.id}
                          draggable
                          onDragStart={() => setDragId(t.id)}
                          onDragEnd={() => setDragId(null)}
                          className={cn(
                            'group cursor-grab rounded-md border border-line bg-white p-2.5 shadow-card active:cursor-grabbing',
                            dragId === t.id && 'opacity-50',
                          )}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <Link to={`/app/tasks/${t.id}`} className="text-[11.5px] font-semibold leading-snug text-ink hover:text-primary-700">
                              {t.title}
                            </Link>
                            <GripVertical className="h-3 w-3 shrink-0 text-ink-faint opacity-0 group-hover:opacity-100" aria-hidden="true" />
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            <PriorityBadge priority={t.priority} />
                          </div>
                          <div className="mt-1.5 flex items-center justify-between gap-1">
                            <span className={cn('text-[10px]', overdue ? 'font-semibold text-danger-600' : 'text-ink-faint')}>
                              {t.deadline ? fmtShort(t.deadline) : 'No date'}
                            </span>
                            <Avatar initials={members.find((m) => m.id === t.ownerId)?.initials ?? ''} tone={members.find((m) => m.id === t.ownerId)?.tone} size="xs" name={members.find((m) => m.id === t.ownerId)?.name} />
                          </div>
                        </li>
                      )
                    })}
                    {colTasks.length === 0 && (
                      <li className="rounded-md border border-dashed border-line-strong px-2 py-4 text-center text-[10px] text-ink-faint">
                        Drop tasks here
                      </li>
                    )}
                  </ul>
                </div>
              )
            })}
          </div>
          <p className="mt-2 text-[10.5px] text-ink-faint">Drag a card to update status. Changes are logged in the audit history.</p>
        </div>
      )}

      {view === 'calendar' && (
        <Card>
          <CardHeader
            title="October 2026"
            description="Deadlines for approved tasks. Demonstration month based on the demo clock."
            action={<Badge tone="neutral">{filtered.filter((t) => t.deadline?.startsWith('2026-10')).length} due this month</Badge>}
          />
          <div className="p-3">
            <div className="grid grid-cols-7 gap-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="pb-1 text-center text-[10px] font-semibold uppercase tracking-wide text-ink-faint">{d}</div>
              ))}
              {calendarDays.map((cell, i) => {
                if (!cell.date) return <div key={`empty-${i}`} className="min-h-[76px] rounded-md bg-surface-sunken/30" />
                const dayTasks = filtered.filter((t) => t.deadline?.slice(0, 10) === cell.date)
                const isToday = cell.date === '2026-10-28'
                const isPast = cell.date < '2026-10-28'
                return (
                  <div key={cell.date} className={cn('min-h-[76px] rounded-md border p-1.5', isToday ? 'border-primary-300 bg-primary-50/40' : 'border-line bg-white')}>
                    <div className="flex items-center justify-between">
                      <span className={cn('text-[10.5px] font-semibold', isToday ? 'text-primary-700' : isPast ? 'text-ink-faint' : 'text-ink-muted')}>
                        {cell.day}
                      </span>
                      {isToday && <span className="rounded-xs bg-primary-600 px-1 text-[8px] font-bold text-white">TODAY</span>}
                    </div>
                    <ul className="mt-1 space-y-0.5">
                      {dayTasks.slice(0, 2).map((t) => (
                        <li key={t.id}>
                          <Link
                            to={`/app/tasks/${t.id}`}
                            className={cn(
                              'block truncate rounded-xs px-1 py-0.5 text-[9.5px] font-medium',
                              t.status === 'Completed'
                                ? 'bg-success-50 text-success-700'
                                : (daysUntil(t.deadline) ?? 0) < 0
                                  ? 'bg-danger-50 text-danger-700'
                                  : 'bg-primary-50 text-primary-800',
                            )}
                            title={t.title}
                          >
                            {t.title}
                          </Link>
                        </li>
                      ))}
                      {dayTasks.length > 2 && (
                        <li className="px-1 text-[9px] text-ink-faint">+{dayTasks.length - 2} more</li>
                      )}
                    </ul>
                  </div>
                )
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-2.5 text-[10.5px] text-ink-soft">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-xs bg-primary-100" aria-hidden="true" /> Scheduled</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-xs bg-danger-50" aria-hidden="true" /> Overdue</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-xs bg-success-50" aria-hidden="true" /> Completed</span>
              <span className="ml-auto">Today is 28 Oct 2026 in the demo clock.</span>
            </div>
          </div>
        </Card>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create task"
        description="Manual creation. The task will be approved immediately because you are creating it as a human."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={submitTask} disabled={!draft.title.trim()} icon={<Check className="h-3.5 w-3.5" />}>Create task</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Task title" htmlFor="new-title" required hint="Be specific about the outcome.">
            <Input id="new-title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. Confirm rollback rehearsal date" />
          </Field>
          {duplicate && draft.title.length > 4 && (
            <div className="flex gap-2 rounded-md border border-warning-200 bg-warning-50 px-3 py-2.5">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-700" aria-hidden="true" />
              <div>
                <p className="text-[11.5px] font-semibold text-warning-900">Possible duplicate</p>
                <p className="text-[11px] leading-relaxed text-warning-900/80">
                  This looks similar to <Link to={`/app/tasks/${duplicate.id}`} className="font-semibold underline">{duplicate.title}</Link>. You can still create it.
                </p>
              </div>
            </div>
          )}
          <Field label="Description" htmlFor="new-desc">
            <Textarea id="new-desc" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="What needs to happen, and what does done look like?" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Owner" htmlFor="new-owner">
              <Select id="new-owner" value={draft.ownerId} onChange={(e) => setDraft({ ...draft, ownerId: e.target.value })}>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name} — {m.title}</option>)}
              </Select>
            </Field>
            <Field label="Deadline" htmlFor="new-deadline" hint="Optional, but tasks without dates are flagged.">
              <Input id="new-deadline" type="date" value={draft.deadline} onChange={(e) => setDraft({ ...draft, deadline: e.target.value })} />
            </Field>
            <Field label="Priority" htmlFor="new-priority">
              <Select id="new-priority" value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value as Priority })}>
                {['Urgent', 'High', 'Medium', 'Low'].map((p) => <option key={p}>{p}</option>)}
              </Select>
            </Field>
            <Field label="Project" htmlFor="new-project">
              <Select id="new-project" value={draft.projectId} onChange={(e) => setDraft({ ...draft, projectId: e.target.value })}>
                {seedProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </Field>
          </div>
          <div className="rounded-md border border-line bg-surface-sunken px-3 py-2 text-[10.5px] leading-relaxed text-ink-soft">
            <CalendarPlus className="mr-1 inline h-3 w-3" aria-hidden="true" />
            This task has no transcript evidence. It will be labelled as manually created and cannot claim an AI source.
          </div>
        </div>
      </Modal>
    </div>
  )
}
