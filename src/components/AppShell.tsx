import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Bell,
  Bot,
  Building2,
  CalendarClock,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Command,
  FileText,
  Gauge,
  GitBranch,
  Inbox,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Network,
  Plug,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  UploadCloud,
  Users,
  X,
} from 'lucide-react'
import { useApp, useApprovalCount } from '../lib/store'
import { currentUser, DEMO_DATE_LABEL, meetings, tasks, decisions } from '../lib/data'
import { cn, relativeTime } from '../lib/utils'
import { Avatar, Badge, Button, IconButton, LinkButton, Modal } from './ui'

const navGroups = [
  {
    label: 'Workspace',
    items: [
      { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/app/meetings', label: 'Meetings', icon: Inbox },
      { to: '/app/intelligence', label: 'Decisions & tasks', icon: GitBranch },
      { to: '/app/projects/p_v2', label: 'Projects', icon: Building2 },
      { to: '/app/analytics', label: 'Analytics', icon: Gauge },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { to: '/app/memory', label: 'Organizational memory', icon: Library },
      { to: '/app/conflicts', label: 'Conflict detection', icon: TriangleAlert },
      { to: '/app/assistant', label: 'Knowledge assistant', icon: Sparkles },
      { to: '/app/agents', label: 'Agent network', icon: Network },
    ],
  },
  {
    label: 'Manage',
    items: [
      { to: '/app/integrations', label: 'Integrations', icon: Plug },
      { to: '/app/team', label: 'Team & roles', icon: Users },
      { to: '/app/audit', label: 'Audit history', icon: Activity },
      { to: '/app/settings', label: 'Settings', icon: Settings },
    ],
  },
]

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [workspaceOpen, setWorkspaceOpen] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { notifications, markNotificationRead, markAllNotificationsRead, conflicts, tasks: allTasks } = useApp()
  const approvalCount = useApprovalCount()
  const unread = notifications.filter((n) => !n.read).length
  const openConflicts = conflicts.filter((c) => c.status === 'Open').length
  const proposed = allTasks.filter((t) => t.approval === 'proposed').length

  useEffect(() => {
    setMobileOpen(false)
    setNotifOpen(false)
    setProfileOpen(false)
    setWorkspaceOpen(false)
    window.scrollTo({ top: 0 })
  }, [location.pathname, location.search])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const title = useMemo(() => {
    const map: Record<string, string> = {
      dashboard: 'Dashboard',
      meetings: 'Meetings',
      intelligence: 'Decisions & tasks',
      analytics: 'Analytics',
      memory: 'Organizational memory',
      conflicts: 'Conflict detection',
      assistant: 'Knowledge assistant',
      agents: 'Agent network',
      integrations: 'Integrations',
      team: 'Team & roles',
      audit: 'Audit history',
      settings: 'Settings',
      upload: 'Upload meeting',
      review: 'Review & approve',
      evidence: 'Evidence',
      tasks: 'Tasks',
      projects: 'Projects',
      processing: 'Processing',
    }
    const seg = location.pathname.split('/')[2] ?? 'dashboard'
    return map[seg] ?? 'Workspace'
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-surface-sunken">
      <a href="#main" className="sr-only skip-link">
        Skip to main content
      </a>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-white/5 bg-navy-900 text-white transition-transform duration-200 on-dark lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Primary navigation"
      >
        <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
          <Link to="/app/dashboard" className="flex items-center gap-2" aria-label="Cadence home">
            <LogoMark />
            <span className="font-display text-[15px] font-extrabold tracking-tight">Cadence</span>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-white/10 px-3 py-3">
          <div className="flex items-center justify-between rounded-md bg-white/5 px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-primary-600 text-[10px] font-bold">NL</span>
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold leading-tight">Northwind Labs</p>
                <p className="truncate text-[10px] text-white/50">V2 launch workspace</p>
              </div>
            </div>
            <Badge tone="dark" className="border-white/10 bg-white/5 text-[9px] text-white/70">
              Demo
            </Badge>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-3 scrollbar-thin">
          <ul className="space-y-0.5">
            <li>
              <NavLink
                to="/app/upload"
                className={({ isActive }) =>
                  cn(
                    'mb-2 flex items-center gap-2 rounded-md border border-primary-500/30 bg-primary-600/95 px-2.5 py-2 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-primary-600',
                    isActive && 'ring-2 ring-primary-400/40',
                  )
                }
              >
                <UploadCloud className="h-4 w-4" aria-hidden="true" />
                Upload meeting
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/app/dashboard"
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors',
                    isActive ? 'bg-white/10 text-white' : 'text-white/65 hover:bg-white/5 hover:text-white',
                  )
                }
              >
                <span className="flex items-center gap-2.5">
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Dashboard
                </span>
              </NavLink>
            </li>
          </ul>

          {navGroups.map((group) => (
            <div key={group.label} className="mt-4">
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/35">{group.label}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const badge =
                    item.label === 'Decisions & tasks'
                      ? approvalCount || undefined
                      : item.label === 'Conflict detection'
                        ? openConflicts || undefined
                        : undefined
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        className={({ isActive }) =>
                          cn(
                            'group flex items-center justify-between gap-2 rounded-md px-2.5 py-[7px] text-[13px] font-medium transition-colors',
                            isActive ? 'bg-white/10 text-white' : 'text-white/65 hover:bg-white/5 hover:text-white',
                          )
                        }
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {badge ? (
                          <span className="rounded-full bg-primary-500/25 px-1.5 py-0.5 text-[10px] font-bold text-primary-200">
                            {badge}
                          </span>
                        ) : null}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-2.5">
          <button
            onClick={() => setTourOpen(true)}
            className="mb-2 w-full rounded-md border border-white/10 bg-white/5 px-2.5 py-2 text-left transition-colors hover:bg-white/10"
          >
            <span className="flex items-center gap-2 text-[12px] font-semibold text-white">
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              Guided demo
            </span>
            <span className="mt-0.5 block text-[10.5px] leading-snug text-white/50">
              {proposed} proposed items · {openConflicts} conflict
            </span>
          </button>
          <Link
            to="/design-system"
            className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-[11px] text-white/50 hover:bg-white/5 hover:text-white/80"
          >
            Design system
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
          </Link>
          <div className="mt-2 flex items-center gap-2 rounded-md bg-white/5 px-2 py-1.5">
            <Avatar initials={currentUser.initials} tone={currentUser.tone} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] font-semibold leading-tight">{currentUser.name}</p>
              <p className="truncate text-[10px] text-white/45">{currentUser.role}</p>
            </div>
            <Link
              to="/auth"
              className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white"
              aria-label="Sign out of the demonstration"
              title="Sign out of the demonstration"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />
      )}

      {/* Top bar */}
      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
          <div className="flex h-14 items-center gap-2 px-3 sm:px-5">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-2 text-ink-muted hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden min-w-0 items-center gap-2 text-[12px] text-ink-soft sm:flex">
              <span className="font-medium text-ink-muted">Northwind Labs</span>
              <ChevronRight className="h-3 w-3" aria-hidden="true" />
              <span className="truncate font-semibold text-ink">{title}</span>
            </div>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <span className="hidden items-center gap-1.5 rounded-md border border-dashed border-line-strong px-2 py-1 text-[10.5px] font-medium text-ink-soft xl:flex">
                <CalendarClock className="h-3 w-3" aria-hidden="true" />
                Demo clock · 28 Oct 2026
              </span>
              <button
                onClick={() => setPaletteOpen(true)}
                className="flex h-8 items-center gap-2 rounded-md border border-line-strong bg-white px-2.5 text-[12px] text-ink-faint shadow-sm transition-colors hover:border-primary-300 hover:text-ink-muted sm:w-56"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Search anything…</span>
                <span className="ml-auto hidden items-center gap-0.5 rounded-xs border border-line bg-surface-sunken px-1 py-0.5 font-mono text-[9.5px] text-ink-soft sm:flex">
                  ⌘K
                </span>
              </button>

              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen((v) => !v)
                    setProfileOpen(false)
                  }}
                  className="relative flex h-8 w-8 items-center justify-center rounded-md border border-line bg-white text-ink-muted shadow-sm hover:bg-surface-sunken"
                  aria-label={`Notifications, ${unread} unread`}
                  aria-expanded={notifOpen}
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-500 px-1 text-[9px] font-bold text-white">
                      {unread}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 top-10 z-30 w-[min(92vw,360px)] animate-fade-up rounded-lg border border-line bg-white shadow-pop">
                    <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
                      <p className="text-[12.5px] font-semibold">Notifications</p>
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-primary-700 hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <ul className="max-h-[320px] divide-y divide-line overflow-y-auto scrollbar-thin">
                      {notifications.slice(0, 5).map((n) => (
                        <li key={n.id}>
                          <Link
                            to={n.href}
                            onClick={() => markNotificationRead(n.id)}
                            className="flex gap-2.5 px-3.5 py-2.5 hover:bg-surface-sunken"
                          >
                            <span
                              className={cn(
                                'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                                n.read ? 'bg-line-strong' : 'bg-primary-500',
                              )}
                              aria-hidden="true"
                            />
                            <span className="min-w-0">
                              <span className="block truncate text-[12px] font-semibold text-ink">{n.title}</span>
                              <span className="mt-0.5 block line-clamp-2 text-[11px] leading-snug text-ink-soft">{n.body}</span>
                              <span className="mt-1 block text-[10px] text-ink-faint">{relativeTime(n.time)}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/app/notifications"
                      className="flex items-center justify-center gap-1 border-t border-line px-3 py-2 text-[11.5px] font-semibold text-primary-700 hover:bg-surface-sunken"
                    >
                      View all notifications
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    setProfileOpen((v) => !v)
                    setNotifOpen(false)
                  }}
                  className="flex items-center gap-1.5 rounded-md p-0.5 hover:bg-slate-100"
                  aria-label="Account menu"
                  aria-expanded={profileOpen}
                >
                  <Avatar initials={currentUser.initials} tone={currentUser.tone} size="md" />
                  <ChevronDown className="hidden h-3 w-3 text-ink-faint sm:block" aria-hidden="true" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-10 z-30 w-64 animate-fade-up rounded-lg border border-line bg-white p-1.5 shadow-pop">
                    <div className="border-b border-line px-2.5 pb-2 pt-1.5">
                      <p className="text-[12.5px] font-semibold text-ink">{currentUser.name}</p>
                      <p className="text-[11px] text-ink-soft">{currentUser.email}</p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <Badge tone="primary">{currentUser.role}</Badge>
                        <Badge tone="neutral">Northwind Labs</Badge>
                      </div>
                    </div>
                    <ul className="py-1 text-[12.5px]">
                      {[
                        { to: '/app/settings', label: 'Profile & preferences', icon: Settings },
                        { to: '/app/settings?section=security', label: 'Security & sessions', icon: ShieldCheck },
                        { to: '/app/team?tab=permissions', label: 'Roles & permissions', icon: Users },
                        { to: '/app/audit', label: 'Audit history', icon: Activity },
                      ].map((i) => (
                        <li key={i.to}>
                          <Link
                            to={i.to}
                            className="flex items-center gap-2 rounded-sm px-2.5 py-1.5 text-ink-muted hover:bg-surface-sunken hover:text-ink"
                          >
                            <i.icon className="h-3.5 w-3.5" aria-hidden="true" />
                            {i.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/auth"
                      className="flex items-center gap-2 rounded-sm border-t border-line px-2.5 py-2 text-[12.5px] text-ink-muted hover:bg-surface-sunken hover:text-ink"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Sign out
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main id="main" className="mx-auto w-full max-w-[1400px] px-3 py-4 sm:px-5 sm:py-6">
          <Outlet />
        </main>

        <footer className="mx-auto w-full max-w-[1400px] px-3 pb-6 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-[11px] text-ink-faint">
            <p>
              Cadence prototype · Demonstration data only · Not a production system · Demo clock {DEMO_DATE_LABEL}
            </p>
            <div className="flex items-center gap-3">
              <Link to="/design-system" className="hover:text-ink-muted">
                Design tokens
              </Link>
              <Link to="/" className="hover:text-ink-muted">
                Landing page
              </Link>
            </div>
          </div>
        </footer>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <DemoTour open={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  )
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn('relative flex h-7 w-7 items-center justify-center rounded-md bg-primary-600', className)}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <path d="M5 15.5 9.5 8.5l3 5 2.5-4 4 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="19" cy="6" r="2.2" fill="#7DE3F4" />
      </svg>
    </span>
  )
}

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (open) {
      setQuery('')
      setCursor(0)
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const nav = [
      ...navGroups.flatMap((g) => g.items.map((i) => ({ type: 'Page', title: i.label, sub: g.label, href: i.to }))),
      { type: 'Page', title: 'Upload meeting', sub: 'Workspace', href: '/app/upload' },
      { type: 'Page', title: 'Review & approve', sub: 'Human approval queue', href: '/app/review' },
      { type: 'Page', title: 'Tasks', sub: 'Execution workspace', href: '/app/tasks' },
      { type: 'Page', title: 'Notifications', sub: 'Workspace', href: '/app/notifications' },
    ]
    const meetingResults = meetings.map((m) => ({
      type: 'Meeting',
      title: m.title,
      sub: `${m.date.slice(0, 10)} · ${m.duration}`,
      href: `/app/meetings/${m.id}`,
    }))
    const taskResults = tasks.slice(0, 20).map((t) => ({
      type: 'Task',
      title: t.title,
      sub: t.status,
      href: `/app/tasks/${t.id}`,
    }))
    const decisionResults = decisions.slice(0, 10).map((d) => ({
      type: 'Decision',
      title: d.title,
      sub: d.status,
      href: `/app/intelligence?tab=decisions`,
    }))
    const all = [...nav, ...meetingResults, ...taskResults, ...decisionResults]
    if (!q) return all.slice(0, 10)
    return all.filter((r) => `${r.title} ${r.sub}`.toLowerCase().includes(q)).slice(0, 12)
  }, [query])

  const go = (href: string) => {
    onClose()
    navigate(href)
  }

  return (
    <Modal open={open} onClose={onClose} title="Search Cadence" description="Pages, meetings, decisions and tasks in this demo workspace." size="md">
      <div className="-mt-1">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setCursor(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setCursor((c) => Math.min(c + 1, results.length - 1))
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                setCursor((c) => Math.max(c - 1, 0))
              }
              if (e.key === 'Enter' && results[cursor]) go(results[cursor].href)
            }}
            placeholder="Search meetings, decisions, tasks…"
            aria-label="Search Cadence"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-activedescendant={results[cursor] ? `cmd-${cursor}` : undefined}
            className="h-10 w-full rounded-md border border-line-strong bg-white pl-9 pr-3 text-[13px] focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          />
        </div>
        <ul id="command-results" role="listbox" aria-label="Search results" className="mt-3 max-h-[320px] space-y-0.5 overflow-y-auto scrollbar-thin">
          {results.length === 0 && (
            <li className="px-3 py-6 text-center text-caption text-ink-soft">No results. Try “migration” or “launch”.</li>
          )}
          {results.map((r, i) => (
            <li key={`${r.type}-${r.title}-${i}`} id={`cmd-${i}`} role="option" aria-selected={cursor === i}>
              <button
                onMouseEnter={() => setCursor(i)}
                onClick={() => go(r.href)}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left',
                  cursor === i ? 'bg-primary-50 text-primary-900' : 'hover:bg-surface-sunken',
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-ink">{r.title}</span>
                  <span className="block truncate text-[11px] text-ink-soft">{r.sub}</span>
                </span>
                <Badge tone="neutral">{r.type}</Badge>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex items-center gap-3 border-t border-line pt-2 text-[10.5px] text-ink-faint">
          <span className="flex items-center gap-1">
            <kbd className="rounded-xs border border-line bg-surface-sunken px-1">↑</kbd>
            <kbd className="rounded-xs border border-line bg-surface-sunken px-1">↓</kbd> to navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded-xs border border-line bg-surface-sunken px-1">Enter</kbd> to open
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded-xs border border-line bg-surface-sunken px-1">Esc</kbd> to close
          </span>
        </p>
      </div>
    </Modal>
  )
}

function DemoTour({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { tasks: allTasks, conflicts } = useApp()
  const conflictResolved = conflicts[0]?.status !== 'Open'
  const steps = [
    { label: 'Open the dashboard and read the execution signal', href: '/app/dashboard', done: true },
    { label: 'Upload the sample V2 readiness transcript', href: '/app/upload', done: false },
    { label: 'Watch the eight processing stages', href: '/app/processing?meeting=m2', done: false },
    { label: 'Read the executive summary', href: '/app/meetings/m2/summary', done: false },
    { label: 'Inspect a task and its transcript evidence', href: '/app/tasks/t_p1', done: false },
    { label: 'Review the launch-date conflict', href: '/app/conflicts', done: conflictResolved },
    { label: 'Set the missing QA deadline and approve tasks', href: '/app/review', done: allTasks.every((t) => t.approval !== 'proposed') },
    { label: 'See approved tasks in the project workspace', href: '/app/projects/p_v2', done: false },
    { label: 'Ask the knowledge assistant about the decision', href: '/app/assistant', done: false },
    { label: 'Check analytics built from the same data', href: '/app/analytics', done: false },
  ]
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Guided demo journey"
      description="A single scenario, start to finish. Everything here uses demonstration data."
      size="lg"
    >
      <div className="space-y-4">
        <div className="rounded-md border border-line bg-surface-sunken px-3 py-2.5 text-caption text-ink-muted">
          <span className="font-semibold text-ink">V2 Product Launch.</span> A previously approved 30 Oct launch date meets a new
          proposal for 15 Nov. Your job is to review the evidence, resolve the conflict, set the missing QA deadline and approve the
          plan.
        </div>
        <ol className="space-y-1">
          {steps.map((s, i) => (
            <li key={s.href}>
              <Link
                to={s.href}
                onClick={onClose}
                className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-surface-sunken"
              >
                <span
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold',
                    s.done ? 'border-success-500 bg-success-500 text-white' : 'border-line-strong text-ink-soft',
                  )}
                >
                  {s.done ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                <span className="flex-1 text-[12.5px] font-medium text-ink">{s.label}</span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
        <p className="text-[11px] leading-relaxed text-ink-soft">
          Steps marked with a tick are already in their completed state in this demo, or reflect actions you have taken in this session.
          The prototype does not call external services.
        </p>
      </div>
    </Modal>
  )
}
