import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ExternalLink,
  Info,
  KeyRound,
  Link2,
  Lock,
  Plug,
  RefreshCw,
  ShieldCheck,
  Unplug,
} from 'lucide-react'
import {
  Badge,
  Banner,
  Button,
  Card,
  CardHeader,
  Checkbox,
  DemoTag,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
} from '../components/ui'
import { integrations as seed } from '../lib/data'
import type { Integration } from '../lib/types'
import { cn, relativeTime } from '../lib/utils'
import { useApp } from '../lib/store'

export default function Integrations() {
  const [items, setItems] = useState<Integration[]>(seed)
  const [target, setTarget] = useState<Integration | null>(null)
  const [mode, setMode] = useState<'connect' | 'disconnect' | 'error' | null>(null)
  const [authorized, setAuthorized] = useState(false)
  const [scope, setScope] = useState('project')
  const { toast, logActivity } = useApp()

  const open = (integration: Integration, next: typeof mode) => {
    setTarget(integration)
    setMode(next)
    setAuthorized(false)
  }

  const finish = () => {
    if (!target || !mode) return
    setItems((prev) =>
      prev.map((i) =>
        i.id === target.id
          ? {
              ...i,
              state: mode === 'disconnect' ? 'Not connected' : 'Connected',
              lastSync: mode === 'disconnect' ? null : '2026-10-28T16:12:00',
            }
          : i,
      ),
    )
    logActivity(
      mode === 'disconnect' ? 'Disconnected integration' : mode === 'error' ? 'Reconnected integration' : 'Connected integration',
      target.name,
      mode === 'disconnect'
        ? 'Authorization revoked for this demonstration workspace. No further sync will occur.'
        : `${scope === 'project' ? 'Project-scoped' : 'Workspace-scoped'} authorization granted for demonstration.`,
      mode === 'disconnect' ? 'Security' : 'Integration',
    )
    toast({
      tone: mode === 'disconnect' ? 'info' : 'success',
      title: mode === 'disconnect' ? `${target.name} disconnected` : `${target.name} connected`,
      description:
        mode === 'disconnect'
          ? 'Credentials would be revoked. Historical links remain in the audit log.'
          : 'Illustrative only — no OAuth token was issued and no data is syncing.',
    })
    setMode(null)
    setTarget(null)
  }

  const stateStyles: Record<Integration['state'], { tone: 'success' | 'warning' | 'danger' | 'neutral'; dot: string }> = {
    Connected: { tone: 'success', dot: 'bg-success-500' },
    'Not connected': { tone: 'neutral', dot: 'bg-ink-faint' },
    'Requires authorization': { tone: 'warning', dot: 'bg-warning-500' },
    'Sync error': { tone: 'danger', dot: 'bg-danger-500' },
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={<><DemoTag label="No real connections" /><span className="text-caption text-ink-soft">{items.filter((i) => i.state === 'Connected').length} of {items.length} illustrative connections</span></>}
        title="Integrations"
        description="Where approved execution would be published. Cadence treats external writes as a separate, explicit step after human approval."
        actions={<Button variant="secondary" icon={<RefreshCw className="h-3.5 w-3.5" />} onClick={() => toast({ tone: 'info', title: 'Sync check simulated', description: 'No external service was contacted.', })}>Check sync status</Button>}
      />

      <Banner tone="warning" title="Illustrative integration states">
        This prototype does not connect to Jira, Linear, Asana, Slack, Google Calendar or Microsoft Teams. No OAuth token exists and no
        record is sent anywhere. The states below demonstrate intended permission and error UX.
      </Banner>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((i) => {
          const s = stateStyles[i.state]
          return (
            <Card key={i.id} className="flex flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-md text-[11px] font-bold text-white"
                    style={{ backgroundColor: i.accent }}
                    aria-hidden="true"
                  >
                    {i.glyph}
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-ink">{i.name}</p>
                    <p className="text-[10.5px] text-ink-soft">{i.category}</p>
                  </div>
                </div>
                <Badge tone={s.tone} dot={s.dot}>{i.state}</Badge>
              </div>
              <p className="mt-2 flex-1 text-[11.5px] leading-relaxed text-ink-muted">{i.description}</p>

              <div className="mt-2 rounded-md border border-line bg-surface-sunken/60 px-2.5 py-2">
                <p className="text-[9.5px] font-semibold uppercase tracking-wide text-ink-faint">Permissions requested</p>
                <ul className="mt-1 space-y-0.5">
                  {i.permissions.map((p) => (
                    <li key={p} className="flex items-center gap-1 text-[10.5px] text-ink-soft">
                      <Check className="h-2.5 w-2.5 text-success-600" aria-hidden="true" /> {p}
                    </li>
                  ))}
                </ul>
              </div>

              {i.state === 'Sync error' && (
                <div className="mt-2 flex gap-1.5 rounded-sm border border-danger-100 bg-danger-50 px-2 py-1.5 text-[10.5px] leading-relaxed text-danger-700">
                  <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  Token expired 7 days ago. No approved task has been pushed. Reconnect to resume.
                </div>
              )}

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5">
                <p className="text-[10px] text-ink-faint">
                  {i.lastSync ? `Last sync ${relativeTime(i.lastSync)}` : 'Never synced'}
                </p>
                {i.state === 'Connected' && (
                  <Button size="sm" variant="ghost" onClick={() => open(i, 'disconnect')} icon={<Unplug className="h-3 w-3" />}>
                    Disconnect
                  </Button>
                )}
                {i.state === 'Sync error' && (
                  <Button size="sm" variant="secondary" onClick={() => open(i, 'error')} icon={<RefreshCw className="h-3 w-3" />}>
                    Reconnect
                  </Button>
                )}
                {i.state === 'Requires authorization' && (
                  <Button size="sm" onClick={() => open(i, 'connect')} icon={<Link2 className="h-3 w-3" />}>
                    Authorize
                  </Button>
                )}
                {i.state === 'Not connected' && (
                  <Button size="sm" variant="secondary" onClick={() => open(i, 'connect')} icon={<Plug className="h-3 w-3" />}>
                    Connect
                  </Button>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="How Cadence handles permissions" icon={<KeyRound className="h-4 w-4 text-ink-soft" />} />
          <ul className="space-y-2.5 px-5 py-4 text-[11.5px] leading-relaxed text-ink-muted">
            {[
              'Integrations are project-scoped by default; Cadence cannot read a project you did not authorize.',
              'Agents never write externally. A human must approve the task and then explicitly send it.',
              'Tokens would be stored server-side and never rendered in the interface.',
              'Disconnecting revokes authorization but keeps an audit record of past sync events.',
              'Sync failures are shown with the last successful sync time so stale data is visible.',
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-500" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="External write policy" description="What approval does and does not do." />
          <div className="space-y-2.5 px-5 py-4">
            {[
              ['Approve a task', 'Publishes internally only. Nothing leaves Cadence.', 'success'],
              ['Send to integration', 'Separate action with its own confirmation and audit entry.', 'primary'],
              ['Change an approved decision', 'Requires conflict review. Never triggered by an integration.', 'warning'],
            ].map(([title, body, tone]) => (
              <div key={title} className="rounded-md border border-line bg-surface-sunken/50 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12px] font-semibold text-ink">{title}</p>
                  <Badge tone={tone as 'success'}>{tone === 'success' ? 'Internal only' : tone === 'primary' ? 'Explicit' : 'Gated'}</Badge>
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">{body}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-line px-5 py-2.5">
            <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
              <Lock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
              Credentials, API keys and access tokens are never displayed anywhere in this product design.
            </p>
          </div>
        </Card>
      </div>

      {/* Connect / reconnect modal */}
      <Modal
        open={mode === 'connect' || mode === 'error'}
        onClose={() => setMode(null)}
        title={mode === 'error' ? `Reconnect ${target?.name}` : `Authorize ${target?.name}`}
        description="Review the permissions before granting access. This is an illustrative flow; no OAuth window opens."
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setMode(null)}>Cancel</Button>
            <Button onClick={finish} disabled={!authorized} icon={<Link2 className="h-3.5 w-3.5" />}>
              {mode === 'error' ? 'Reconnect' : 'Authorize access'}
            </Button>
          </>
        }
      >
        {target && (
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 rounded-md border border-line bg-surface-sunken/60 px-3 py-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md text-[10px] font-bold text-white" style={{ backgroundColor: target.accent }}>
                {target.glyph}
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-ink">{target.name}</p>
                <p className="text-[10.5px] text-ink-soft">{target.category} · {target.permissions.length} scopes requested</p>
              </div>
            </div>
            <Field label="Access scope" htmlFor="scope" hint="Choose the narrowest scope that works.">
              <Select id="scope" value={scope} onChange={(e) => setScope(e.target.value)}>
                <option value="project">V2 Product Launch only (recommended)</option>
                <option value="workspace">Entire Northwind Labs workspace</option>
              </Select>
            </Field>
            <fieldset className="rounded-md border border-line px-3 py-2.5">
              <legend className="px-1 text-[11px] font-semibold text-ink">Requested permissions</legend>
              <ul className="space-y-1">
                {target.permissions.map((p) => (
                  <li key={p} className="flex items-start gap-1.5 text-[11.5px] text-ink-muted">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-success-600" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </fieldset>
            <Banner tone="info" title="What Cadence will not do">
              It will not read unrelated projects, send messages without approval, or store tokens in the browser.
            </Banner>
            <Checkbox
              id="authorize"
              checked={authorized}
              onChange={setAuthorized}
              label={`I authorize this illustrative ${target.name} connection for the demo workspace.`}
              description="No credentials are exchanged. This only changes the demonstration state."
            />
            <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
              <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
              In production this screen would open the provider's consent screen, validate scopes and store an encrypted token server-side.
            </p>
          </div>
        )}
      </Modal>

      {/* Disconnect modal */}
      <Modal
        open={mode === 'disconnect'}
        onClose={() => setMode(null)}
        title={`Disconnect ${target?.name}?`}
        description="Cadence will stop syncing immediately. Existing audit records remain."
        tone="danger"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setMode(null)}>Cancel</Button>
            <Button variant="danger" onClick={finish} icon={<Unplug className="h-3.5 w-3.5" />}>Disconnect</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="rounded-md border border-danger-100 bg-danger-50/60 px-3 py-2.5 text-[11.5px] leading-relaxed text-danger-800">
            Tasks already published inside Cadence are unaffected. Nothing is deleted. No external issues or messages are removed.
          </div>
          <ul className="space-y-1.5 text-[11.5px] text-ink-muted">
            <li>· Authorization would be revoked server-side.</li>
            <li>· Scheduled syncs would stop immediately.</li>
            <li>· The audit history keeps the connection and disconnection events.</li>
          </ul>
        </div>
      </Modal>
    </div>
  )
}
