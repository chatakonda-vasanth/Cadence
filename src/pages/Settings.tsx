import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Bot,
  Check,
  Download,
  Eye,
  Fingerprint,
  Globe2,
  Laptop,
  Lock,
  LogOut,
  Mail,
  MonitorSmartphone,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Banner,
  Button,
  Card,
  CardHeader,
  Checkbox,
  DemoTag,
  Field,
  Input,
  LinkButton,
  Modal,
  PageHeader,
  Select,
  Tabs,
  Table,
  Td,
  Th,
} from '../components/ui'
import { currentUser } from '../lib/data'
import { useApp } from '../lib/store'
import { cn, fmtDateTime } from '../lib/utils'

const sections = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'ai', label: 'AI preferences' },
  { id: 'privacy', label: 'Privacy & data' },
  { id: 'security', label: 'Security & sessions' },
  { id: 'workspace', label: 'Workspace' },
]

export default function Settings() {
  const [params, setParams] = useSearchParams()
  const section = params.get('section') ?? 'profile'
  const { toast, logActivity } = useApp()
  const [name, setName] = useState(currentUser.name)
  const [title, setTitle] = useState(currentUser.title)
  const [timezone, setTimezone] = useState(currentUser.timezone)
  const [language, setLanguage] = useState('en-US')
  const [digest, setDigest] = useState(true)
  const [prefs, setPrefs] = useState({ approvals: true, conflicts: true, deadlines: true, product: false })
  const [aiLabels, setAiLabels] = useState(true)
  const [citations, setCitations] = useState(true)
  const [suggestions, setSuggestions] = useState(true)
  const [confidence, setConfidence] = useState('all')
  const [retention, setRetention] = useState('12')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deniedOpen, setDeniedOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [revokeTarget, setRevokeTarget] = useState<string | null>(null)
  const [sessions, setSessions] = useState([
    { id: 's1', device: 'MacBook Pro · Chrome 141', location: 'San Francisco, US', ip: '198.51.100.24', current: true, last: '2026-10-28T16:04:00' },
    { id: 's2', device: 'iPhone 16 · Cadence iOS', location: 'San Francisco, US', ip: '198.51.100.24', current: false, last: '2026-10-27T08:41:00' },
    { id: 's3', device: 'Windows 11 · Edge 140', location: 'New York, US', ip: '203.0.113.88', current: false, last: '2026-10-21T14:12:00' },
  ])

  const setSection = (id: string) => {
    const next = new URLSearchParams(params)
    next.set('section', id)
    setParams(next, { replace: true })
  }

  const save = (label: string) => {
    logActivity('Updated settings', label, 'Demonstration preference change; nothing is persisted server-side.', 'Workspace')
    toast({ tone: 'success', title: 'Preferences saved', description: 'Stored locally for this demonstration session.' })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={<><DemoTag /><span className="text-caption text-ink-soft">Personal settings · Northwind Labs</span></>}
        title="Settings"
        description="Profile, AI behavior, privacy and session controls. Changes here only affect this demonstration session."
        actions={<LinkButton to="/app/team" variant="secondary" icon={<UserRound className="h-3.5 w-3.5" />}>Team settings</LinkButton>}
      />

      <div className="grid gap-4 lg:grid-cols-[200px_minmax(0,1fr)]">
        <Card className="h-fit p-2">
          <nav aria-label="Settings sections">
            <ul className="space-y-0.5">
              {sections.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => setSection(s.id)}
                    aria-current={section === s.id ? 'page' : undefined}
                    className={cn(
                      'flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors',
                      section === s.id ? 'bg-primary-50 text-primary-800' : 'text-ink-muted hover:bg-surface-sunken hover:text-ink',
                    )}
                  >
                    {s.label}
                    {s.id === 'security' && <ShieldCheck className="h-3 w-3 text-ink-faint" aria-hidden="true" />}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-2 border-t border-line px-2.5 pt-2">
            <Link to="/auth" className="flex items-center gap-1.5 rounded-md px-1 py-1.5 text-[11.5px] text-ink-soft hover:text-ink">
              <LogOut className="h-3 w-3" aria-hidden="true" /> Sign out
            </Link>
          </div>
        </Card>

        <div className="space-y-4">
          {section === 'profile' && (
            <>
              <Card>
                <CardHeader title="Profile" description="How you appear to teammates in approvals and audit records." />
                <div className="space-y-4 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Avatar initials="AC" tone="bg-primary-600 text-white" size="lg" />
                    <div>
                      <p className="text-[13px] font-semibold text-ink">{currentUser.name}</p>
                      <p className="text-[11px] text-ink-soft">{currentUser.email} · {currentUser.role}</p>
                      <p className="mt-1 text-[10.5px] text-ink-faint">Avatar upload is not implemented in this prototype.</p>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Full name" htmlFor="profile-name" required>
                      <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} />
                    </Field>
                    <Field label="Job title" htmlFor="profile-title">
                      <Input id="profile-title" value={title} onChange={(e) => setTitle(e.target.value)} />
                    </Field>
                    <Field label="Work email" htmlFor="profile-email" hint="Changing email requires re-verification in production.">
                      <Input id="profile-email" value={currentUser.email} readOnly disabled />
                    </Field>
                    <Field label="Timezone" htmlFor="profile-tz" hint="Used for deadlines and reminders.">
                      <Select id="profile-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                        <option value="America/Los_Angeles">Pacific Time (US)</option>
                        <option value="America/New_York">Eastern Time (US)</option>
                        <option value="Europe/London">London</option>
                        <option value="Europe/Stockholm">Stockholm</option>
                      </Select>
                    </Field>
                    <Field label="Language" htmlFor="profile-language">
                      <Select id="profile-language" value={language} onChange={(e) => setLanguage(e.target.value)}>
                        <option value="en-US">English (United States)</option>
                        <option value="en-GB">English (United Kingdom)</option>
                        <option value="de-DE">Deutsch (Beta)</option>
                        <option value="ja-JP">日本語 (Beta)</option>
                      </Select>
                    </Field>
                    <Field label="Role in workspace" htmlFor="profile-role" hint="Only Administrators can change roles.">
                      <Input id="profile-role" value={currentUser.role} disabled />
                    </Field>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-line bg-surface-sunken/50 px-5 py-3">
                  <p className="flex items-center gap-1.5 text-[10.5px] text-ink-faint">
                    <Globe2 className="h-3 w-3" aria-hidden="true" /> Language support is illustrative.
                  </p>
                  <Button onClick={() => save('Profile')} icon={<Check className="h-3.5 w-3.5" />}>Save changes</Button>
                </div>
              </Card>

              <Card>
                <CardHeader title="Account" description="Demo account details." />
                <dl className="divide-y divide-line text-[12px]">
                  {[
                    ['Plan', 'Hackathon demonstration'],
                    ['Member since', '2 October 2026'],
                    ['Data region', 'US (demonstration only)'],
                    ['Authentication', 'Simulated · no credentials stored'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-2 px-5 py-2.5">
                      <dt className="text-ink-soft">{k}</dt>
                      <dd className="font-medium text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
            </>
          )}

          {section === 'notifications' && (
            <Card>
              <CardHeader title="Notification settings" description="Same preferences as the notification center." />
              <div className="divide-y divide-line">
                {([
                  ['approvals', 'Approval requests', 'Notify when AI proposals need a human decision.'],
                  ['conflicts', 'Decision conflicts', 'Notify when a proposal contradicts approved memory.'],
                  ['deadlines', 'Upcoming deadlines', 'Tasks due within three days.'],
                  ['product', 'Product updates', 'Occasional changes to the Cadence demo.'],
                ] as const).map(([key, label, desc]) => (
                  <div key={key} className="flex items-start justify-between gap-3 px-5 py-3">
                    <div>
                      <p className="text-[12.5px] font-medium text-ink">{label}</p>
                      <p className="text-[11px] text-ink-soft">{desc}</p>
                    </div>
                    <button
                      role="switch"
                      aria-checked={prefs[key]}
                      aria-label={label}
                      onClick={() => setPrefs({ ...prefs, [key]: !prefs[key] })}
                      className={cn('relative mt-0.5 h-4 w-7 shrink-0 rounded-full', prefs[key] ? 'bg-primary-600' : 'bg-slate-300')}
                    >
                      <span className={cn('absolute top-0.5 h-3 w-3 rounded-full bg-white', prefs[key] ? 'left-3.5' : 'left-0.5')} />
                    </button>
                  </div>
                ))}
                <div className="flex items-start justify-between gap-3 px-5 py-3">
                  <div>
                    <p className="text-[12.5px] font-medium text-ink">Overdue digest</p>
                    <p className="text-[11px] text-ink-soft">Daily summary of overdue work.</p>
                  </div>
                  <button
                    role="switch"
                    aria-checked={digest}
                    aria-label="Overdue digest"
                    onClick={() => setDigest((v) => !v)}
                    className={cn('relative mt-0.5 h-4 w-7 shrink-0 rounded-full', digest ? 'bg-primary-600' : 'bg-slate-300')}
                  >
                    <span className={cn('absolute top-0.5 h-3 w-3 rounded-full bg-white', digest ? 'left-3.5' : 'left-0.5')} />
                  </button>
                </div>
              </div>
              <div className="flex justify-end border-t border-line bg-surface-sunken/50 px-5 py-3">
                <Button onClick={() => save('Notifications')} icon={<Check className="h-3.5 w-3.5" />}>Save preferences</Button>
              </div>
            </Card>
          )}

          {section === 'ai' && (
            <>
              <Card>
                <CardHeader
                  title="AI preferences"
                  description="Control how AI output appears. Approval behavior cannot be automated."
                  icon={<Sparkles className="h-4 w-4 text-violet-500" />}
                />
                <div className="divide-y divide-line">
                  {[
                    ['Label AI-generated content', 'Always show a label on generated summaries, tasks and answers.', aiLabels, setAiLabels, false],
                    ['Always show source citations', 'Required for every generated answer. Cannot be disabled in production.', citations, setCitations, true],
                    ['Show AI recommendations', 'Display next-step suggestions alongside verified records.', suggestions, setSuggestions, false],
                  ].map(([label, desc, value, setter, locked]) => (
                    <div key={label as string} className="flex items-start justify-between gap-3 px-5 py-3">
                      <div>
                        <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
                          {label as string}
                          {Boolean(locked) && <Lock className="h-2.5 w-2.5 text-ink-faint" aria-hidden="true" />}
                        </p>
                        <p className="text-[11px] text-ink-soft">{desc as string}</p>
                      </div>
                      <button
                        role="switch"
                        aria-checked={Boolean(value)}
                        aria-label={label as string}
                        disabled={Boolean(locked)}
                        onClick={() => (setter as (v: boolean) => void)(!value)}
                        className={cn('relative mt-0.5 h-4 w-7 shrink-0 rounded-full', value ? 'bg-primary-600' : 'bg-slate-300', locked && 'opacity-60')}
                      >
                        <span className={cn('absolute top-0.5 h-3 w-3 rounded-full bg-white', value ? 'left-3.5' : 'left-0.5')} />
                      </button>
                    </div>
                  ))}
                  <div className="px-5 py-3">
                    <Field label="Default confidence filter" htmlFor="confidence-filter" hint="Records below the threshold are highlighted for review, never hidden.">
                      <Select id="confidence-filter" value={confidence} onChange={(e) => setConfidence(e.target.value)} className="max-w-xs">
                        <option value="all">Show all confidence levels</option>
                        <option value="medium">Highlight Medium and Low</option>
                        <option value="low">Highlight Low only</option>
                      </Select>
                    </Field>
                  </div>
                </div>
                <div className="border-t border-line bg-warning-50/50 px-5 py-3">
                  <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-warning-800">
                    <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    There is no setting that lets AI approve its own work, assign an unconfirmed owner, invent a deadline or write to an
                    external tool.
                  </p>
                </div>
                <div className="flex justify-end border-t border-line px-5 py-3">
                  <Button onClick={() => save('AI preferences')} icon={<Check className="h-3.5 w-3.5" />}>Save AI preferences</Button>
                </div>
              </Card>

              <Card>
                <CardHeader title="AI data use" description="What happens to meeting content." />
                <div className="space-y-2.5 px-5 py-4 text-[11.5px] leading-relaxed text-ink-muted">
                  <p><span className="font-semibold text-ink">In this prototype:</span> nothing is uploaded, processed or retained. All extraction results are pre-written demonstration data.</p>
                  <p><span className="font-semibold text-ink">Intended production behavior:</span> meeting content is processed only within the requesting workspace, never used to train shared models without explicit consent, and retained according to the workspace policy.</p>
                  <p><span className="font-semibold text-ink">Human control:</span> AI output is provisional until approved. Any model error can be corrected, rejected or re-run, and the correction is audited.</p>
                </div>
              </Card>
            </>
          )}

          {section === 'privacy' && (
            <>
              <Card>
                <CardHeader title="Data retention" description="Applies to transcripts, evidence and AI output in a production deployment." />
                <div className="space-y-3 px-5 py-4">
                  <Field label="Transcript and evidence retention" htmlFor="retention" hint="After this period, evidence is deleted and decisions remain without quotations.">
                    <Select id="retention" value={retention} onChange={(e) => setRetention(e.target.value)} className="max-w-sm">
                      <option value="3">3 months after the meeting</option>
                      <option value="6">6 months after the meeting</option>
                      <option value="12">12 months after the meeting (default)</option>
                      <option value="36">36 months for approved decisions only</option>
                    </Select>
                  </Field>
                  <Banner tone="info" title="Records that outlive evidence">
                    Approved decisions and their approval history are retained even if the raw transcript is removed. Their evidence
                    reference becomes “evidence expired”, never a fabricated quotation.
                  </Banner>
                </div>
                <div className="flex justify-end border-t border-line bg-surface-sunken/50 px-5 py-3">
                  <Button onClick={() => save('Retention policy')} icon={<Check className="h-3.5 w-3.5" />}>Save retention</Button>
                </div>
              </Card>

              <Card>
                <CardHeader title="Export and deletion" description="Your data rights, demonstrated." />
                <div className="divide-y divide-line">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                    <div>
                      <p className="text-[12.5px] font-medium text-ink">Export workspace data</p>
                      <p className="text-[11px] text-ink-soft">Meetings, decisions, tasks and audit history as JSON.</p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => toast({ tone: 'info', title: 'Export simulated', description: 'A production system would deliver a signed download link.' })} icon={<Download className="h-3 w-3" />}>
                      Request export
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                    <div>
                      <p className="text-[12.5px] font-medium text-ink">Request data deletion</p>
                      <p className="text-[11px] text-ink-soft">Requires Administrator approval and a typed confirmation.</p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => setDeleteOpen(true)} icon={<Trash2 className="h-3 w-3" />}>Start request</Button>
                  </div>
                  <div className="px-5 py-3">
                    <p className="text-[11px] font-medium text-ink">Privacy policy acknowledgement</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">
                      This prototype has no privacy policy, no data controller and no live data processing. The screens demonstrate
                      intended controls only.
                    </p>
                  </div>
                </div>
              </Card>
            </>
          )}

          {section === 'security' && (
            <>
              <Card>
                <CardHeader title="Authentication" description="Simulated security state for the demo." action={<Badge tone="neutral">Demo</Badge>} />
                <div className="divide-y divide-line">
                  {[
                    ['Password', 'Last changed 41 days ago', 'Change password'],
                    ['Two-factor authentication', 'Authenticator app · enabled', 'Manage'],
                    ['Recovery email', currentUser.email, 'Update'],
                    ['Passkeys', 'No passkeys registered', 'Add passkey'],
                  ].map(([label, status, action], i) => (
                    <div key={label} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-surface-sunken text-ink-soft">
                          {i === 1 ? <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> : i === 3 ? <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" /> : <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                        </span>
                        <div>
                          <p className="text-[12.5px] font-medium text-ink">{label}</p>
                          <p className="text-[11px] text-ink-soft">{status}</p>
                        </div>
                      </div>
                      <Button variant="secondary" size="sm" onClick={() => toast({ tone: 'info', title: `${action} is simulated`, description: 'No credentials are stored or changed in this prototype.' })}>
                        {action}
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="border-t border-line px-5 py-2.5">
                  <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
                    <ShieldAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    No password, key or token is displayed anywhere in this interface. Production authentication must be implemented and
                    tested separately.
                  </p>
                </div>
              </Card>

              <Card>
                <CardHeader title="Active sessions" description="Revoke any session you do not recognize." />
                <Table label="Active sessions">
                  <thead>
                    <tr>
                      <Th>Device</Th>
                      <Th className="hidden sm:table-cell">Location</Th>
                      <Th className="hidden md:table-cell">Last active</Th>
                      <Th>Action</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((s) => (
                      <tr key={s.id}>
                        <Td>
                          <span className="flex items-center gap-2">
                            {s.device.includes('iPhone') ? <MonitorSmartphone className="h-3.5 w-3.5 text-ink-soft" aria-hidden="true" /> : <Laptop className="h-3.5 w-3.5 text-ink-soft" aria-hidden="true" />}
                            <span>
                              <span className="block font-medium text-ink">{s.device}</span>
                              <span className="block text-[10.5px] text-ink-soft">{s.ip}</span>
                            </span>
                            {s.current && <Badge tone="success">This device</Badge>}
                          </span>
                        </Td>
                        <Td className="hidden sm:table-cell">{s.location}</Td>
                        <Td className="hidden md:table-cell">{fmtDateTime(s.last)}</Td>
                        <Td>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={s.current}
                            onClick={() => setRevokeTarget(s.id)}
                            icon={<LogOut className="h-3 w-3" />}
                          >
                            Revoke
                          </Button>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-2.5">
                  <p className="text-[10.5px] text-ink-soft">Session data is simulated. No real tokens exist.</p>
                  <Button size="sm" variant="ghost" onClick={() => setDeniedOpen(true)} icon={<Eye className="h-3 w-3" />}>Preview access denied</Button>
                </div>
              </Card>
            </>
          )}

          {section === 'workspace' && (
            <>
              <Card>
                <CardHeader title="Workspace" description="Organization-level settings. Some actions require Administrator." />
                <div className="space-y-3 px-5 py-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Workspace name" htmlFor="ws-name">
                      <Input id="ws-name" defaultValue="Northwind Labs" />
                    </Field>
                    <Field label="Workspace URL" htmlFor="ws-url" hint="Used for bookmarks and deep links.">
                      <Input id="ws-url" defaultValue="northwind.cadence.demo" disabled />
                    </Field>
                    <Field label="Default project role" htmlFor="ws-role" hint="Applied to invited members.">
                      <Select id="ws-role" defaultValue="Member">
                        <option>Viewer</option>
                        <option>Member</option>
                        <option>Team Leader</option>
                        <option>Project Manager</option>
                      </Select>
                    </Field>
                    <Field label="Meeting retention" htmlFor="ws-retention">
                      <Select id="ws-retention" defaultValue="12">
                        <option value="3">3 months</option>
                        <option value="12">12 months</option>
                        <option value="36">36 months</option>
                      </Select>
                    </Field>
                  </div>
                  <Banner tone="warning" title="Administrator required">
                    Renaming the workspace and changing default roles require the Administrator role. These controls are visible so
                    permission boundaries are clear, but they are disabled for the demo role.
                  </Banner>
                </div>
                <div className="flex justify-end border-t border-line bg-surface-sunken/50 px-5 py-3">
                  <Button onClick={() => save('Workspace settings')} icon={<Check className="h-3.5 w-3.5" />}>Save workspace</Button>
                </div>
              </Card>

              <Card>
                <CardHeader title="Danger zone" description="Irreversible actions in a production workspace." />
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                  <div>
                    <p className="text-[12.5px] font-medium text-ink">Delete workspace</p>
                    <p className="text-[11px] text-ink-soft">Requires owner confirmation. Not available in this demo.</p>
                  </div>
                  <Button variant="danger" size="sm" onClick={() => setDeniedOpen(true)} disabled icon={<Trash2 className="h-3 w-3" />}>
                    Delete workspace
                  </Button>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Request data deletion"
        description="This demonstrates the confirmation friction for a destructive request. Nothing is deleted in this prototype."
        tone="danger"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              disabled={deleteConfirm !== 'DELETE MY DATA'}
              onClick={() => {
                setDeleteOpen(false)
                setDeleteConfirm('')
                logActivity('Requested data deletion', 'Northwind Labs', 'Deletion request demonstrated; no data was deleted.', 'Security')
                toast({ tone: 'info', title: 'Deletion request simulated', description: 'Administrator approval would be required before any deletion.' })
              }}
            >
              Submit request
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Banner tone="danger" title="What would be deleted">
            Transcripts, evidence quotations, meeting metadata and AI-generated proposals for this workspace. Approved decisions would
            remain only where retention policy requires them, with evidence marked expired.
          </Banner>
          <Field label="Type DELETE MY DATA to confirm" htmlFor="delete-confirm" required>
            <Input id="delete-confirm" value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} placeholder="DELETE MY DATA" />
          </Field>
          <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
            <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
            A production request would be reviewed by an Administrator and logged with requester, scope and timestamp.
          </p>
        </div>
      </Modal>

      <Modal
        open={!!revokeTarget}
        onClose={() => setRevokeTarget(null)}
        title="Revoke session?"
        description="The device would be signed out immediately and would need to authenticate again."
        footer={
          <>
            <Button variant="ghost" onClick={() => setRevokeTarget(null)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                setSessions((prev) => prev.filter((s) => s.id !== revokeTarget))
                setRevokeTarget(null)
                logActivity('Revoked session', 'Session', 'Demonstration session revoked.', 'Security')
                toast({ tone: 'success', title: 'Session revoked', description: 'Simulated revocation only.' })
              }}
            >
              Revoke session
            </Button>
          </>
        }
      >
        <p className="text-[12px] text-ink-muted">
          Revoking a session does not delete any work. Approval history stays intact and other sessions are unaffected.
        </p>
      </Modal>

      <Modal
        open={deniedOpen}
        onClose={() => setDeniedOpen(false)}
        title="Restricted action"
        description="Access-denied state for insufficient permissions."
        size="md"
        footer={<Button variant="secondary" onClick={() => setDeniedOpen(false)}>Close preview</Button>}
      >
        <div className="flex flex-col items-center py-4 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-danger-50 text-danger-600">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-[14px] font-semibold text-ink">You do not have access to this action</p>
          <p className="mt-1 max-w-sm text-[12px] leading-relaxed text-ink-soft">
            Deleting a workspace and resolving decision conflicts require the Administrator role. Your current role is Project
            Manager. This is a demonstration of the access-denied state — no permission check is actually enforced in this prototype.
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <Badge tone="neutral">Your role: Project Manager</Badge>
            <Badge tone="warning">Required: Administrator</Badge>
          </div>
          <button
            onClick={() => {
              setDeniedOpen(false)
              toast({ tone: 'info', title: 'Access request simulated', description: 'Mei Lin (Administrator) would review the request. No permissions changed.' })
              logActivity('Requested administrator access', 'Role: Project Manager', 'Demonstration request only; no permission granted.', 'Security')
            }}
            className="mt-4 flex items-center gap-1 text-[11.5px] font-semibold text-primary-700 hover:underline"
          >
            Request administrator access
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </Modal>

      <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
        <Mail className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
        Settings are not persisted. Refreshing restores the demonstration defaults. Prototype only — not a production security
        configuration.
      </p>
    </div>
  )
}
