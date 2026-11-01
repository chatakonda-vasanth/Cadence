import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  Mail,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react'
import { Button, Field, Input, Badge } from '../components/ui'
import { LogoMark } from '../components/AppShell'
import { cn } from '../lib/utils'

type Mode = 'signin' | 'signup' | 'forgot' | 'verify' | 'reset' | 'mfa'

const strengthRules = [
  { id: 'len', label: 'At least 12 characters', test: (v: string) => v.length >= 12 },
  { id: 'case', label: 'Upper and lower case', test: (v: string) => /[A-Z]/.test(v) && /[a-z]/.test(v) },
  { id: 'num', label: 'A number', test: (v: string) => /\d/.test(v) },
  { id: 'sym', label: 'A symbol', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
]

const modeCopy: Record<Mode, { title: string; sub: string }> = {
  signin: { title: 'Sign in to Cadence', sub: 'Access your workspace, approvals and execution history.' },
  signup: { title: 'Create your workspace', sub: 'Start turning meetings into accountable execution.' },
  forgot: { title: 'Reset your password', sub: 'We will send a single-use reset link if the address is registered.' },
  verify: { title: 'Verify your email', sub: 'Enter the six-digit code sent to your work email.' },
  reset: { title: 'Choose a new password', sub: 'Set a password you have not used for this workspace before.' },
  mfa: { title: 'Two-factor verification', sub: 'Enter the six-digit code from your authenticator app.' },
}

export default function Auth() {
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('avery.chen@northwind.demo')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [name, setName] = useState('')
  const [org, setOrg] = useState('Northwind Labs')
  const [code, setCode] = useState('')
  const [useMfa, setUseMfa] = useState(true)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const navigate = useNavigate()

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const strength = strengthRules.filter((r) => r.test(password)).length
  const strengthLabel = strength <= 1 ? 'Weak' : strength === 2 ? 'Fair' : strength === 3 ? 'Good' : 'Strong'
  const strengthColor = strength <= 1 ? 'bg-danger-500' : strength === 2 ? 'bg-warning-500' : strength === 3 ? 'bg-primary-500' : 'bg-success-500'
  const pwValid = strength === strengthRules.length
  const match = password.length > 0 && password === confirm

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setTouched({ email: true, password: true, confirm: true, name: true })
    if (!emailValid) return
    if (mode === 'signin') {
      if (password.length < 8) return
      setLoading(true)
      window.setTimeout(() => {
        setLoading(false)
        if (useMfa) setMode('mfa')
        else navigate('/app/dashboard')
      }, 700)
      return
    }
    if (mode === 'signup') {
      if (!name.trim() || !pwValid || !match) return
      setLoading(true)
      window.setTimeout(() => {
        setLoading(false)
        setMode('verify')
      }, 700)
      return
    }
    if (mode === 'forgot') {
      setLoading(true)
      window.setTimeout(() => {
        setLoading(false)
        setNotice('Prototype: no email was sent. A production system would return the same message for any address.')
      }, 650)
      return
    }
    if (mode === 'reset') {
      if (!pwValid || !match) return
      setLoading(true)
      window.setTimeout(() => {
        setLoading(false)
        setNotice('Password would be updated. In this prototype, continue to the demo workspace.')
      }, 650)
      return
    }
    if (mode === 'verify' || mode === 'mfa') {
      if (code.replace(/\s/g, '').length !== 6) return
      setLoading(true)
      window.setTimeout(() => {
        setLoading(false)
        navigate('/app/dashboard')
      }, 700)
    }
  }

  const title = modeCopy[mode]

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-navy-950 p-10 text-white lg:flex on-dark">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 top-20 h-[420px] w-[420px] rounded-full opacity-30 blur-[110px]"
          style={{ background: 'radial-gradient(circle, #2559E6 0%, transparent 65%)' }}
          aria-hidden="true"
        />
        <Link to="/" className="relative flex items-center gap-2">
          <LogoMark />
          <span className="font-display text-[15px] font-extrabold tracking-tight">Cadence</span>
        </Link>

        <div className="relative max-w-md">
          <Badge tone="dark" icon={<ShieldCheck className="h-3 w-3" />}>Enterprise workspace</Badge>
          <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-tight tracking-tight">
            Every decision, traceable. Every approval, logged.
          </h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-white/55">
            Cadence keeps evidence attached to execution so your team can prove what was agreed — and see whether it happened.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              ['Workspace-scoped data', 'Records stay inside Northwind Labs. Cross-organization access is denied by design.'],
              ['Role-aware interface', 'Viewers cannot approve tasks or edit decisions.'],
              ['Session visibility', 'Review and revoke active sessions from settings.'],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                <div>
                  <p className="text-[12.5px] font-semibold">{t}</p>
                  <p className="text-[11.5px] leading-relaxed text-white/45">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-lg border border-white/10 bg-white/[0.04] p-3.5">
          <div className="flex gap-2.5">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning-400" aria-hidden="true" />
            <p className="text-[11.5px] leading-relaxed text-white/55">
              <span className="font-semibold text-white/80">Prototype authentication.</span> No real credentials are checked, no
              accounts are created and no session tokens are issued. The screens demonstrate intended UX states only.
            </p>
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <LogoMark />
              <span className="font-display text-[15px] font-extrabold text-ink">Cadence</span>
            </Link>
            <Badge tone="warning">Prototype</Badge>
          </div>

          {(mode === 'signin' || mode === 'signup') && (
            <div className="mb-6 flex rounded-md border border-line bg-surface-sunken p-0.5" role="tablist" aria-label="Authentication mode">
              {(['signin', 'signup'] as Mode[]).map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => {
                    setMode(m)
                    setNotice(null)
                    setTouched({})
                  }}
                  className={cn(
                    'flex-1 rounded-sm py-1.5 text-[12.5px] font-semibold transition-colors',
                    mode === m ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink',
                  )}
                >
                  {m === 'signin' ? 'Sign in' : 'Create account'}
                </button>
              ))}
            </div>
          )}

          {mode !== 'signin' && mode !== 'signup' && (
            <button
              onClick={() => {
                setMode('signin')
                setNotice(null)
              }}
              className="mb-5 flex items-center gap-1.5 text-[12px] font-semibold text-ink-soft hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to sign in
            </button>
          )}

          <h1 className="text-[22px] font-bold tracking-tight text-ink">{title.title}</h1>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{title.sub}</p>

          {notice && (
            <div role="status" className="mt-4 flex gap-2 rounded-md border border-primary-100 bg-primary-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-primary-900">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {notice}
            </div>
          )}

          <form onSubmit={submit} className="mt-5 space-y-3.5" noValidate>
            {mode === 'signup' && (
              <>
                <Field label="Full name" htmlFor="name" required error={touched.name && !name.trim() ? 'Enter your name.' : undefined}>
                  <Input
                    id="name"
                    value={name}
                    autoComplete="name"
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                    invalid={touched.name && !name.trim()}
                    placeholder="Avery Chen"
                    aria-describedby={touched.name && !name.trim() ? 'name-error' : undefined}
                  />
                </Field>
                <Field label="Workspace" htmlFor="org" hint="You can invite teammates after verification.">
                  <Input id="org" value={org} onChange={(e) => setOrg(e.target.value)} autoComplete="organization" />
                </Field>
              </>
            )}

            <Field
              label="Work email"
              htmlFor="email"
              required
              error={touched.email && !emailValid ? 'Enter a valid work email address.' : undefined}
            >
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                <Input
                  id="email"
                  type="email"
                  className="pl-9"
                  value={email}
                  autoComplete="email"
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  invalid={touched.email && !emailValid}
                  aria-describedby={touched.email && !emailValid ? 'email-error' : undefined}
                />
              </div>
            </Field>

            {(mode === 'signin' || mode === 'signup' || mode === 'reset') && (
              <Field
                label={mode === 'reset' ? 'New password' : 'Password'}
                htmlFor="password"
                required
                error={
                  touched.password && mode === 'signin' && password.length < 8
                    ? 'Password must be at least 8 characters.'
                    : touched.password && mode !== 'signin' && !pwValid
                      ? 'Meet all password requirements.'
                      : undefined
                }
              >
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                  <Input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    className="pl-9 pr-10"
                    value={password}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                    invalid={touched.password && (mode === 'signin' ? password.length < 8 : !pwValid)}
                    aria-describedby={mode === 'signin' ? undefined : 'password-requirements'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-faint hover:bg-slate-100 hover:text-ink"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    aria-pressed={showPw}
                  >
                    {showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
                {(mode === 'signup' || mode === 'reset') && (
                  <div id="password-requirements" className="mt-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div className="flex flex-1 gap-1" aria-hidden="true">
                        {[0, 1, 2, 3].map((i) => (
                          <span
                            key={i}
                            className={cn('h-1 flex-1 rounded-full', i < strength ? strengthColor : 'bg-slate-200')}
                          />
                        ))}
                      </div>
                      <span className="text-[10.5px] font-semibold text-ink-soft" aria-live="polite">
                        {password ? strengthLabel : 'Strength'}
                      </span>
                    </div>
                    <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                      {strengthRules.map((r) => {
                        const ok = r.test(password)
                        return (
                          <li key={r.id} className={cn('flex items-center gap-1 text-[10.5px]', ok ? 'text-success-700' : 'text-ink-faint')}>
                            <Check className={cn('h-2.5 w-2.5', !ok && 'opacity-30')} aria-hidden="true" />
                            {r.label}
                            <span className="sr-only">{ok ? 'met' : 'not met'}</span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
              </Field>
            )}

            {(mode === 'signup' || mode === 'reset') && (
              <Field
                label="Confirm password"
                htmlFor="confirm"
                required
                error={touched.confirm && !match ? 'Passwords do not match.' : undefined}
              >
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                  <Input
                    id="confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className="pl-9 pr-10"
                    value={confirm}
                    autoComplete="new-password"
                    onChange={(e) => setConfirm(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
                    invalid={touched.confirm && !match}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-faint hover:bg-slate-100 hover:text-ink"
                    aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                  >
                    {showConfirm ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </Field>
            )}

            {(mode === 'verify' || mode === 'mfa') && (
              <Field
                label="Six-digit code"
                htmlFor="code"
                required
                hint={mode === 'mfa' ? 'Demo: enter any six digits, for example 123456.' : 'Demo: enter any six digits.'}
                error={code.length > 0 && code.replace(/\s/g, '').length !== 6 ? 'Enter all six digits.' : undefined}
              >
                <Input
                  id="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  className="h-11 text-center font-mono text-[18px] tracking-[0.4em]"
                  aria-describedby="code-hint"
                  placeholder="000000"
                />
              </Field>
            )}

            {mode === 'signin' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                  <input type="checkbox" checked={useMfa} onChange={(e) => setUseMfa(e.target.checked)} className="h-3.5 w-3.5 rounded-xs accent-primary-600" />
                  Preview MFA step
                </label>
                <button type="button" onClick={() => setMode('forgot')} className="text-[12px] font-semibold text-primary-700 hover:underline">
                  Forgot password?
                </button>
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loading} iconRight={!loading ? <ArrowRight className="h-4 w-4" /> : undefined}>
              {mode === 'signin'
                ? 'Sign in'
                : mode === 'signup'
                  ? 'Create workspace'
                  : mode === 'forgot'
                    ? 'Send reset link'
                    : mode === 'reset'
                      ? 'Update password'
                      : 'Verify code'}
            </Button>
          </form>

          <div className="mt-4 space-y-2">
            <Button
              variant="secondary"
              className="w-full"
              size="lg"
              onClick={() => navigate('/app/dashboard')}
              icon={<Fingerprint className="h-4 w-4" aria-hidden="true" />}
            >
              Continue to demo workspace
            </Button>
            <p className="text-center text-[11px] leading-relaxed text-ink-faint">
              Demonstration only — no real authentication, authorization or session handling is implemented.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-line pt-5 text-[11px] text-ink-faint">
            <Link to="/" className="hover:text-ink-muted">Product overview</Link>
            <span aria-hidden="true">·</span>
            <Link to="/design-system" className="hover:text-ink-muted">Design system</Link>
            <span aria-hidden="true">·</span>
            <Link to="/app/settings?section=security" className="hover:text-ink-muted">Session policy</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
