import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Banner,
  Button,
  Card,
  CardHeader,
  DemoTag,
  Field,
  Input,
  Modal,
  PageHeader,
  SearchInput,
  Select,
  Table,
  Td,
  Th,
  Tabs,
} from '../components/ui'
import { memberById, members } from '../lib/data'
import type { Role } from '../lib/types'
import { cn, relativeTime } from '../lib/utils'
import { useApp } from '../lib/store'

const roles: Role[] = ['Administrator', 'Project Manager', 'Team Leader', 'Member', 'Viewer']

const capabilities = [
  { name: 'View meetings and summaries', roles: ['Administrator', 'Project Manager', 'Team Leader', 'Member', 'Viewer'] },
  { name: 'Approve tasks in own projects', roles: ['Administrator', 'Project Manager', 'Team Leader'] },
  { name: 'Resolve decision conflicts', roles: ['Administrator'] },
  { name: 'Edit approved decisions', roles: ['Administrator'] },
  { name: 'Upload and process meetings', roles: ['Administrator', 'Project Manager', 'Team Leader', 'Member'] },
  { name: 'Manage integrations', roles: ['Administrator', 'Project Manager'] },
  { name: 'Invite and remove members', roles: ['Administrator'] },
  { name: 'View audit history', roles: ['Administrator', 'Project Manager'] },
  { name: 'Export workspace data', roles: ['Administrator', 'Project Manager'] },
  { name: 'Change retention policy', roles: ['Administrator'] },
]

export default function Team() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? 'members'
  const [query, setQuery] = useState('')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<Role>('Member')
  const [inviteSent, setInviteSent] = useState<string[]>([])
  const { toast, logActivity } = useApp()

  const setTab = (id: string) => {
    const next = new URLSearchParams(params)
    next.set('tab', id)
    setParams(next, { replace: true })
  }

  const filtered = members.filter((m) => `${m.name} ${m.email} ${m.team}`.toLowerCase().includes(query.toLowerCase()))

  const sendInvite = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail)) return
    setInviteSent((prev) => [...prev, inviteEmail])
    logActivity('Invited member', inviteEmail, `Invited with ${inviteRole} role (simulated).`, 'Workspace')
    toast({ tone: 'success', title: 'Invitation simulated', description: `${inviteEmail} would receive an invitation as ${inviteRole}.` })
    setInviteOpen(false)
    setInviteEmail('')
    setInviteRole('Member')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={<><DemoTag /><span className="text-caption text-ink-soft">{members.length} members · 1 invited · 5 roles</span></>}
        title="Team & roles"
        description="Who can see and change what. Roles are shown as a permission model; enforcement would live in the backend, not this interface."
        actions={
          <>
            <Button variant="secondary" onClick={() => setTab('permissions')} icon={<ShieldCheck className="h-3.5 w-3.5" />}>Permission matrix</Button>
            <Button onClick={() => setInviteOpen(true)} icon={<UserPlus className="h-3.5 w-3.5" />}>Invite member</Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Administrators', value: members.filter((m) => m.role === 'Administrator').length, note: 'Full workspace control', icon: ShieldCheck },
          { label: 'Project managers', value: members.filter((m) => m.role === 'Project Manager').length, note: 'Approve work in projects', icon: Users },
          { label: 'Viewers', value: members.filter((m) => m.role === 'Viewer').length, note: 'Read-only analytics', icon: Lock },
        ].map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-soft">{s.label}</p>
                  <p className="mt-1 text-[22px] font-bold leading-none text-ink">{s.value}</p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-surface-sunken text-ink-soft">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-ink-soft">{s.note}</p>
            </Card>
          )
        })}
      </div>

      <Card>
        <div className="px-4 pt-2">
          <Tabs
            size="sm"
            ariaLabel="Team sections"
            active={tab}
            onChange={setTab}
            items={[
              { id: 'members', label: 'Directory', count: members.length },
              { id: 'roles', label: 'Roles', count: roles.length },
              { id: 'permissions', label: 'Permissions' },
            ]}
          />
        </div>

        {tab === 'members' && (
          <>
            <div className="border-b border-line px-4 py-3">
              <SearchInput value={query} onChange={setQuery} placeholder="Search members by name, email or team…" className="max-w-md" />
            </div>
            <Table label="Team directory">
              <thead>
                <tr>
                  <Th>Member</Th>
                  <Th className="hidden md:table-cell">Team</Th>
                  <Th>Role</Th>
                  <Th className="hidden sm:table-cell">Status</Th>
                  <Th className="hidden lg:table-cell">Last active</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-surface-sunken/60">
                    <Td>
                      <span className="flex items-center gap-2">
                        <Avatar initials={m.initials} tone={m.tone} size="sm" />
                        <span>
                          <span className="block font-medium text-ink">{m.name} {m.id === 'u_avery' && <span className="text-[10px] text-ink-faint">(you)</span>}</span>
                          <span className="block text-[10.5px] text-ink-soft">{m.email}</span>
                        </span>
                      </span>
                    </Td>
                    <Td className="hidden md:table-cell">
                      <p className="text-[12px] text-ink-muted">{m.team}</p>
                      <p className="text-[10.5px] text-ink-faint">{m.title}</p>
                    </Td>
                    <Td><Badge tone={m.role === 'Administrator' ? 'violet' : m.role === 'Viewer' ? 'neutral' : 'primary'}>{m.role}</Badge></Td>
                    <Td className="hidden sm:table-cell">
                      <Badge tone={m.status === 'Active' ? 'success' : m.status === 'Invited' ? 'warning' : 'neutral'} dot={m.status === 'Active' ? 'bg-success-500' : m.status === 'Invited' ? 'bg-warning-500' : 'bg-ink-faint'}>
                        {m.status}
                      </Badge>
                    </Td>
                    <Td className="hidden lg:table-cell text-[11.5px]">{m.lastActive === 'Never' ? 'Never' : m.lastActive === 'Now' ? 'Now' : relativeTime('2026-10-28T12:00:00') === m.lastActive ? m.lastActive : m.lastActive}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {inviteSent.length > 0 && (
              <div className="border-t border-line bg-warning-50/40 px-4 py-2.5">
                <p className="text-[11px] text-ink-muted">
                  <span className="font-semibold text-ink">Invited this session:</span> {inviteSent.join(', ')} — simulated, no email sent.
                </p>
              </div>
            )}
            <div className="border-t border-line px-4 py-2.5">
              <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
                <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                Members only see projects they belong to. Cross-workspace records are never listed.
              </p>
            </div>
          </>
        )}

        {tab === 'roles' && (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {roles.map((r) => {
              const count = members.filter((m) => m.role === r).length
              const can = capabilities.filter((c) => c.roles.includes(r))
              return (
                <div key={r} className="rounded-lg border border-line bg-white p-3.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[12.5px] font-semibold text-ink">{r}</p>
                    <Badge tone="neutral">{count} {count === 1 ? 'member' : 'members'}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">
                    {r === 'Administrator' && 'Full control of workspace, decisions, roles and retention.'}
                    {r === 'Project Manager' && 'Runs projects, approves work and manages integrations within scope.'}
                    {r === 'Team Leader' && 'Leads a team, approves work in their projects, cannot change decisions.'}
                    {r === 'Member' && 'Uploads meetings, reviews evidence and completes assigned work.'}
                    {r === 'Viewer' && 'Read-only access to approved work and analytics. Cannot approve anything.'}
                  </p>
                  <p className="mt-2 text-[9.5px] font-semibold uppercase tracking-wide text-ink-faint">Key capabilities</p>
                  <ul className="mt-1 space-y-0.5">
                    {can.slice(0, 4).map((c) => (
                      <li key={c.name} className="flex items-center gap-1 text-[10.5px] text-ink-muted">
                        <Check className="h-2.5 w-2.5 text-success-600" aria-hidden="true" /> {c.name}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[10px] text-ink-faint">{can.length} of {capabilities.length} capabilities</p>
                </div>
              )
            })}
            <div className="rounded-lg border border-dashed border-line-strong p-3.5">
              <Lock className="h-4 w-4 text-ink-soft" aria-hidden="true" />
              <p className="mt-1.5 text-[12px] font-semibold text-ink">Custom roles</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">
                Not available in this prototype. Custom roles would need server-enforced policy and an approval workflow for changes.
              </p>
              <Button size="sm" variant="secondary" className="mt-2" disabled>Create custom role</Button>
            </div>
          </div>
        )}

        {tab === 'permissions' && (
          <div className="p-4">
            <Banner tone="info" title="UX demonstration only">
              The matrix below communicates intended permission boundaries. This prototype does not enforce role-based access control;
              real authorization must be implemented server-side and tested for every endpoint.
            </Banner>
            <div className="mt-3 overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[720px] border-collapse text-left" aria-label="Role permission matrix">
                <thead>
                  <tr>
                    <Th className="sticky left-0 bg-surface-sunken">Capability</Th>
                    {roles.map((r) => <Th key={r} className="text-center">{r}</Th>)}
                  </tr>
                </thead>
                <tbody>
                  {capabilities.map((c) => (
                    <tr key={c.name} className="hover:bg-surface-sunken/50">
                      <Td className="font-medium text-ink">{c.name}</Td>
                      {roles.map((r) => {
                        const allowed = c.roles.includes(r)
                        return (
                          <Td key={r} className="text-center">
                            <span
                              className={cn(
                                'inline-flex h-5 w-5 items-center justify-center rounded-full',
                                allowed ? 'bg-success-50 text-success-600' : 'bg-surface-sunken text-ink-faint',
                              )}
                              title={allowed ? 'Allowed' : 'Not permitted'}
                            >
                              {allowed ? <Check className="h-3 w-3" aria-hidden="true" /> : <X className="h-3 w-3" aria-hidden="true" />}
                              <span className="sr-only">{allowed ? 'allowed' : 'not permitted'}</span>
                            </span>
                          </Td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone="success" icon={<CheckCircle2 className="h-3 w-3" />}>Allowed</Badge>
              <Badge tone="neutral" icon={<X className="h-3 w-3" />}>Not permitted</Badge>
              <Link to="/app/settings?section=security" className="ml-auto flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline">
                Preview access-denied state <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Invitations" description="Pending and recent." />
          <ul className="divide-y divide-line">
            {members.filter((m) => m.status === 'Invited').map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                <div>
                  <p className="text-[12px] font-medium text-ink">{m.email}</p>
                  <p className="text-[10.5px] text-ink-soft">Invited as {m.role} · {m.lastActive === 'Never' ? 'not yet opened' : m.lastActive}</p>
                </div>
                <Badge tone="warning" icon={<Clock className="h-3 w-3" />}>Pending</Badge>
              </li>
            ))}
            {inviteSent.map((email) => (
              <li key={email} className="flex items-center justify-between gap-2 px-4 py-2.5">
                <div>
                  <p className="text-[12px] font-medium text-ink">{email}</p>
                  <p className="text-[10.5px] text-ink-soft">Invited this session · demo</p>
                </div>
                <Badge tone="neutral">Simulated</Badge>
              </li>
            ))}
          </ul>
          <div className="border-t border-line px-4 py-2.5">
            <Button size="sm" variant="secondary" onClick={() => setInviteOpen(true)} icon={<UserPlus className="h-3 w-3" />}>Invite another member</Button>
          </div>
        </Card>

        <Card>
          <CardHeader title="Organization" description="Northwind Labs" />
          <dl className="divide-y divide-line text-[12px]">
            {[
              ['Workspace', 'Northwind Labs'],
              ['Members', `${members.length} seats in demo`],
              ['Owner', 'Mei Lin (Administrator)'],
              ['Data region', 'US (demonstration)'],
              ['SSO', 'Not configured in prototype'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-2 px-4 py-2.5">
                <dt className="text-ink-soft">{k}</dt>
                <dd className="font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="border-t border-line px-4 py-2.5">
            <Link to="/app/settings?section=workspace" className="flex items-center justify-between text-[11px] font-semibold text-primary-700 hover:underline">
              Workspace settings <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </div>

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite a teammate"
        description="Simulated invitation. No email is sent and no account is created."
        footer={
          <>
            <Button variant="ghost" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button onClick={sendInvite} disabled={!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail)} icon={<Mail className="h-3.5 w-3.5" />}>
              Send invitation
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Work email" htmlFor="invite-email" required hint="Only workspace email domains would be accepted in production.">
            <Input id="invite-email" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="teammate@northwind.demo" />
          </Field>
          <Field label="Role" htmlFor="invite-role" hint="Scope of access for this member.">
            <Select id="invite-role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value as Role)}>
              {roles.map((r) => <option key={r}>{r}</option>)}
            </Select>
          </Field>
          <div className="rounded-md border border-line bg-surface-sunken px-3 py-2.5">
            <p className="text-[11px] font-semibold text-ink">What {inviteRole} can do</p>
            <ul className="mt-1 space-y-0.5">
              {capabilities.filter((c) => c.roles.includes(inviteRole)).slice(0, 5).map((c) => (
                <li key={c.name} className="flex items-center gap-1 text-[10.5px] text-ink-muted">
                  <Check className="h-2.5 w-2.5 text-success-600" aria-hidden="true" /> {c.name}
                </li>
              ))}
            </ul>
            <p className="mt-1 text-[10px] text-ink-faint">
              {capabilities.filter((c) => c.roles.includes(inviteRole)).length} of {capabilities.length} capabilities granted.
            </p>
          </div>
          <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
            <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
            Invitations expire after seven days. Administrators can revoke access at any time.
          </p>
        </div>
      </Modal>
    </div>
  )
}
