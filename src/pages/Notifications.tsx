import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bell, BellOff, Check, CheckCheck, Clock, GitBranch, Slack, Sparkles, TriangleAlert } from 'lucide-react'
import { Badge, Button, Card, CardHeader, DemoTag, EmptyState, PageHeader, Tabs } from '../components/ui'
import { useApp } from '../lib/store'
import { cn, relativeTime } from '../lib/utils'

const typeTone: Record<string, 'warning' | 'primary' | 'violet' | 'danger' | 'success' | 'neutral'> = {
  Conflict: 'warning',
  Approval: 'violet',
  Deadline: 'primary',
  Overdue: 'danger',
  Decision: 'success',
  Reminder: 'neutral',
}

export default function Notifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead, toast } = useApp()
  const [tab, setTab] = useState('all')
  const [prefs, setPrefs] = useState({
    approvals: true,
    conflicts: true,
    deadlines: true,
    overdue: true,
    digest: false,
    slack: true,
    email: false,
  })

  const filtered = notifications.filter((n) => {
    if (tab === 'unread') return !n.read
    if (tab === 'approvals') return n.type === 'Approval'
    if (tab === 'deadlines') return n.type === 'Deadline' || n.type === 'Overdue'
    if (tab === 'conflicts') return n.type === 'Conflict' || n.type === 'Decision'
    return true
  })
  const unread = notifications.filter((n) => !n.read).length

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={<><DemoTag /><span className="text-caption text-ink-soft">{unread} unread of {notifications.length}</span></>}
        title="Notifications"
        description="Deadlines, approvals, conflicts and decision changes. Notifications never execute an action — they link you to the review surface."
        actions={
          <>
            <Button variant="secondary" onClick={() => { markAllNotificationsRead(); toast({ tone: 'success', title: 'All notifications marked read' }) }} icon={<CheckCheck className="h-3.5 w-3.5" />}>
              Mark all read
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Card>
          <div className="px-4 pt-2">
            <Tabs
              size="sm"
              ariaLabel="Notification filters"
              active={tab}
              onChange={setTab}
              items={[
                { id: 'all', label: 'All', count: notifications.length },
                { id: 'unread', label: 'Unread', count: unread },
                { id: 'approvals', label: 'Approvals', count: notifications.filter((n) => n.type === 'Approval').length },
                { id: 'deadlines', label: 'Deadlines', count: notifications.filter((n) => n.type === 'Deadline' || n.type === 'Overdue').length },
                { id: 'conflicts', label: 'Conflicts', count: notifications.filter((n) => n.type === 'Conflict' || n.type === 'Decision').length },
              ]}
            />
          </div>
          {filtered.length === 0 ? (
            <EmptyState icon={<BellOff className="h-4 w-4" />} title="Nothing here" description="You are up to date for this filter." />
          ) : (
            <ul className="divide-y divide-line">
              {filtered.map((n) => (
                <li key={n.id} className={cn('px-4 py-3', !n.read && 'bg-primary-50/20')}>
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                        n.read ? 'bg-line-strong' : 'bg-primary-500',
                      )}
                      aria-label={n.read ? 'Read' : 'Unread'}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link to={n.href} onClick={() => markNotificationRead(n.id)} className="text-[12.5px] font-semibold text-ink hover:text-primary-700">
                          {n.title}
                        </Link>
                        <Badge tone={typeTone[n.type]}>{n.type}</Badge>
                        {!n.read && <span className="text-[9.5px] font-semibold uppercase tracking-wide text-primary-700">New</span>}
                      </div>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-muted">{n.body}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[10.5px] text-ink-faint">
                        <span>{relativeTime(n.time)}</span>
                        <span aria-hidden="true">·</span>
                        <Link to={n.href} onClick={() => markNotificationRead(n.id)} className="font-semibold text-primary-700 hover:underline">
                          Open
                        </Link>
                        {!n.read && (
                          <>
                            <span aria-hidden="true">·</span>
                            <button onClick={() => markNotificationRead(n.id)} className="font-medium hover:text-ink">
                              Mark read
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    {n.type === 'Conflict' && <TriangleAlert className="h-4 w-4 shrink-0 text-warning-600" aria-hidden="true" />}
                    {n.type === 'Approval' && <GitBranch className="h-4 w-4 shrink-0 text-violet-500" aria-hidden="true" />}
                    {n.type === 'Overdue' && <Clock className="h-4 w-4 shrink-0 text-danger-500" aria-hidden="true" />}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Notification preferences" description="Saved locally for this demonstration only." icon={<Bell className="h-4 w-4 text-ink-soft" />} />
            <div className="divide-y divide-line">
              {[
                ['approvals', 'Approval requests', 'When AI proposals need a human decision.'],
                ['conflicts', 'Decision conflicts', 'When a proposal contradicts approved memory.'],
                ['deadlines', 'Upcoming deadlines', 'Tasks due in the next three days.'],
                ['overdue', 'Overdue tasks', 'Anything past its approved deadline.'],
                ['digest', 'Daily execution digest', 'One summary at 8:00 AM in your timezone.'],
              ].map(([key, title, desc]) => (
                <div key={key as string} className="flex items-start justify-between gap-3 px-4 py-2.5">
                  <div>
                    <p className="text-[12px] font-medium text-ink">{title as string}</p>
                    <p className="text-[10.5px] text-ink-soft">{desc as string}</p>
                  </div>
                  <button
                    role="switch"
                    aria-checked={prefs[key as keyof typeof prefs]}
                    aria-label={title as string}
                    onClick={() => setPrefs({ ...prefs, [key]: !prefs[key as keyof typeof prefs] })}
                    className={cn(
                      'relative mt-0.5 h-4 w-7 shrink-0 rounded-full transition-colors',
                      prefs[key as keyof typeof prefs] ? 'bg-primary-600' : 'bg-slate-300',
                    )}
                  >
                    <span className={cn('absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all', prefs[key as keyof typeof prefs] ? 'left-3.5' : 'left-0.5')} />
                  </button>
                </div>
              ))}
            </div>
            <div className="border-t border-line px-4 py-2.5">
              <p className="text-[10.5px] leading-relaxed text-ink-faint">
                In a production system these preferences control real delivery channels with server-side authorization.
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader title="Delivery channels" description="Illustrative integration states." />
            <ul className="divide-y divide-line">
              {[
                { name: 'In-app', icon: Bell, state: 'On', tone: 'success' as const, note: 'Always available' },
                { name: 'Slack (#v2-launch)', icon: Slack, state: prefs.slack ? 'On' : 'Off', tone: prefs.slack ? ('success' as const) : ('neutral' as const), note: 'Connected in demo' },
                { name: 'Email digest', icon: Bell, state: prefs.email ? 'On' : 'Off', tone: prefs.email ? ('success' as const) : ('neutral' as const), note: 'Not configured' },
              ].map((c) => (
                <li key={c.name} className="flex items-center justify-between gap-2 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <c.icon className="h-3.5 w-3.5 text-ink-soft" aria-hidden="true" />
                    <div>
                      <p className="text-[12px] font-medium text-ink">{c.name}</p>
                      <p className="text-[10.5px] text-ink-soft">{c.note}</p>
                    </div>
                  </div>
                  <Badge tone={c.tone}>{c.state}</Badge>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-4 py-2.5">
              <Link to="/app/integrations" className="flex items-center justify-between text-[11px] font-semibold text-primary-700 hover:underline">
                Manage integrations
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </Card>

          <div className="rounded-md border border-line bg-surface-sunken px-3 py-2.5">
            <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-soft">
              <Check className="mt-0.5 h-3 w-3 shrink-0 text-success-500" aria-hidden="true" />
              Notifications are derived from the same demonstration records as the rest of the workspace. No email or Slack message is
              actually sent.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
