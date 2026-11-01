import React, { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
  Loader2,
  Search,
  X,
} from 'lucide-react'
import { cn } from '../lib/utils'
import type { Confidence, Priority, TaskStatus } from '../lib/types'
import { confidenceStyles, priorityStyles, statusStyles } from '../lib/utils'
import { useApp } from '../lib/store'

/* ---------------------------------- Button --------------------------------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'subtle' | 'danger' | 'dark' | 'success'
type ButtonSize = 'sm' | 'md' | 'lg'

const buttonBase =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-md transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-offset-2 whitespace-nowrap'

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 shadow-sm',
  secondary: 'bg-white text-ink border border-line-strong hover:bg-surface-sunken active:bg-slate-100 shadow-sm',
  ghost: 'text-ink-muted hover:text-ink hover:bg-slate-100 active:bg-slate-200',
  subtle: 'bg-primary-50 text-primary-700 hover:bg-primary-100 active:bg-primary-200',
  danger: 'bg-danger-600 text-white hover:bg-danger-700 active:bg-danger-700 shadow-sm',
  dark: 'bg-white/10 text-white border border-white/20 hover:bg-white/20 backdrop-blur',
  success: 'bg-success-600 text-white hover:bg-success-700 shadow-sm',
}

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-9 px-3.5 text-[13px]',
  lg: 'h-11 px-5 text-sm',
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: React.ReactNode
  iconRight?: React.ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  iconRight,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonBase, buttonVariants[variant], buttonSizes[size], className)}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : icon}
      {children}
      {iconRight}
    </button>
  )
}

interface LinkButtonProps {
  to: string
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: React.ReactNode
  iconRight?: React.ReactNode
  className?: string
  children: React.ReactNode
  'aria-label'?: string
}

export function LinkButton({ to, variant = 'primary', size = 'md', icon, iconRight, className, children, ...rest }: LinkButtonProps) {
  return (
    <Link
      to={to}
      {...rest}
      className={cn(buttonBase, buttonVariants[variant], buttonSizes[size], className)}
    >
      {icon}
      {children}
      {iconRight}
    </Link>
  )
}

export function IconButton({
  label,
  children,
  className,
  variant = 'ghost',
  size = 'md',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string
  variant?: ButtonVariant
  size?: 'sm' | 'md'
}) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center justify-center rounded-md transition-colors',
        variant === 'ghost' && 'text-ink-soft hover:bg-slate-100 hover:text-ink',
        variant === 'secondary' && 'border border-line bg-white text-ink-muted hover:bg-surface-sunken',
        variant === 'dark' && 'text-white/70 hover:bg-white/10 hover:text-white',
        size === 'sm' ? 'h-7 w-7' : 'h-9 w-9',
        className,
      )}
    >
      {children}
    </button>
  )
}

/* ---------------------------------- Badges --------------------------------- */

type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'violet' | 'cyan' | 'dark'

const badgeTones: Record<BadgeTone, string> = {
  neutral: 'bg-surface-sunken text-ink-muted border-line',
  primary: 'bg-primary-50 text-primary-700 border-primary-100',
  success: 'bg-success-50 text-success-700 border-success-100',
  warning: 'bg-warning-50 text-warning-700 border-warning-100',
  danger: 'bg-danger-50 text-danger-700 border-danger-100',
  violet: 'bg-violet-50 text-violet-600 border-violet-100',
  cyan: 'bg-cyan-50 text-cyan-700 border-cyan-100',
  dark: 'bg-navy-800 text-white/80 border-white/10',
}

export function Badge({
  tone = 'neutral',
  children,
  className,
  icon,
  dot,
}: {
  tone?: BadgeTone
  children: React.ReactNode
  className?: string
  icon?: React.ReactNode
  dot?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-xs border px-1.5 py-0.5 text-[11px] font-semibold leading-4',
        badgeTones[tone],
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dot)} aria-hidden="true" />}
      {icon}
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const s = statusStyles[status]
  return (
    <Badge className={s.className} dot={s.dot}>
      {status}
    </Badge>
  )
}

export function PriorityBadge({ priority, withLabel = true }: { priority: Priority; withLabel?: boolean }) {
  const p = priorityStyles[priority]
  return (
    <Badge className={p.className} dot={p.dot}>
      {withLabel ? priority : <span className="sr-only">{priority}</span>}
    </Badge>
  )
}

export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  const c = confidenceStyles[confidence]
  const Icon = confidence === 'High' ? CheckCircle2 : confidence === 'Medium' ? AlertTriangle : AlertCircle
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 rounded-xs border px-1.5 py-0.5 text-[11px] font-semibold', c.className)}
      title={`Confidence: ${confidence} — ${c.description}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {confidence} confidence
    </span>
  )
}

export function DemoTag({ label = 'Demonstration data' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-xs border border-dashed border-line-strong bg-surface-sunken px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
      <span className="h-1 w-1 rounded-full bg-ink-faint" aria-hidden="true" />
      {label}
    </span>
  )
}

/* ---------------------------------- Avatar --------------------------------- */

export function Avatar({
  initials,
  tone = 'bg-primary-600 text-white',
  size = 'md',
  name,
  className,
}: {
  initials: string
  tone?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  name?: string
  className?: string
}) {
  const sizes = {
    xs: 'h-5 w-5 text-[9px]',
    sm: 'h-6 w-6 text-[10px]',
    md: 'h-8 w-8 text-[11px]',
    lg: 'h-11 w-11 text-[13px]',
  }
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold', tone, sizes[size], className)}
      title={name}
      aria-hidden={name ? undefined : true}
    >
      {initials}
    </span>
  )
}

export function AvatarGroup({ people, max = 4 }: { people: { initials: string; name: string; tone: string }[]; max?: number }) {
  const shown = people.slice(0, max)
  const extra = people.length - shown.length
  return (
    <div className="flex items-center" aria-label={`${people.length} participants`}>
      {shown.map((p, i) => (
        <span key={p.name} className={cn('rounded-full ring-2 ring-white', i > 0 && '-ml-1.5')}>
          <Avatar initials={p.initials} name={p.name} tone={p.tone} size="sm" />
        </span>
      ))}
      {extra > 0 && (
        <span className="-ml-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-ink-muted ring-2 ring-white">
          +{extra}
        </span>
      )}
    </div>
  )
}

/* ---------------------------------- Cards ---------------------------------- */

export function Card({
  children,
  className,
  as: Tag = 'div',
  ...rest
}: {
  children: React.ReactNode
  className?: string
  as?: React.ElementType
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag {...rest} className={cn('rounded-lg border border-line bg-surface shadow-card', className)}>
      {children}
    </Tag>
  )
}

export function CardHeader({
  title,
  description,
  action,
  className,
  icon,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  className?: string
  icon?: React.ReactNode
}) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4', className)}>
      <div className="min-w-0">
        <h3 className="flex items-center gap-2 text-card font-semibold text-ink">
          {icon}
          {title}
        </h3>
        {description && <p className="mt-0.5 text-caption text-ink-soft">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: {
  eyebrow?: React.ReactNode
  title: string
  description?: string
  actions?: React.ReactNode
  meta?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 flex flex-wrap items-center gap-2">{eyebrow}</div>}
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-page">{title}</h1>
        {description && <p className="mt-1.5 max-w-3xl text-body text-ink-muted">{description}</p>}
        {meta && <div className="mt-3 flex flex-wrap items-center gap-3 text-caption text-ink-soft">{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/* ---------------------------------- Fields --------------------------------- */

export function Field({
  label,
  hint,
  error,
  required,
  children,
  htmlFor,
  className,
}: {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: React.ReactNode
  htmlFor: string
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="flex items-center gap-1 text-[13px] font-semibold text-ink">
        {label}
        {required && (
          <span className="text-danger-600" aria-hidden="true">
            *
          </span>
        )}
        {required && <span className="sr-only">(required)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${htmlFor}-hint`} className="text-caption text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${htmlFor}-error`} className="flex items-start gap-1 text-caption font-medium text-danger-600">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

const controlBase =
  'w-full rounded-md border bg-white px-3 text-[13px] text-ink shadow-sm transition-colors placeholder:text-ink-faint focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed disabled:bg-surface-sunken'

export function Input({
  className,
  invalid,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...rest}
      aria-invalid={invalid || undefined}
      className={cn(controlBase, 'h-9', invalid ? 'border-danger-500' : 'border-line-strong', className)}
    />
  )
}

export function Textarea({
  className,
  invalid,
  ...rest
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      {...rest}
      aria-invalid={invalid || undefined}
      className={cn(controlBase, 'min-h-[84px] py-2 leading-relaxed', invalid ? 'border-danger-500' : 'border-line-strong', className)}
    />
  )
}

export function Select({
  className,
  children,
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        {...rest}
        className={cn(controlBase, 'h-9 appearance-none border-line-strong pr-8', className)}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
    </div>
  )
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search',
  className,
  label,
  onKeyDown,
  id,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
  label?: string
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>
  id?: string
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  return (
    <div className={cn('relative', className)}>
      <label htmlFor={inputId} className="sr-only">
        {label ?? placeholder}
      </label>
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className={cn(controlBase, 'h-9 border-line-strong pl-8 pr-8')}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-ink-faint hover:bg-slate-100 hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}

/* ----------------------------------- Tabs ---------------------------------- */

export interface TabItem {
  id: string
  label: string
  count?: number
}

export function Tabs({
  items,
  active,
  onChange,
  className,
  size = 'md',
  ariaLabel = 'Sections',
}: {
  items: TabItem[]
  active: string
  onChange: (id: string) => void
  className?: string
  size?: 'sm' | 'md'
  ariaLabel?: string
}) {
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = items.findIndex((i) => i.id === active)
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const next = e.key === 'ArrowRight' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length
      onChange(items[next].id)
      const el = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]
      el?.focus()
    }
    if (e.key === 'Home') {
      e.preventDefault()
      onChange(items[0].id)
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[0]?.focus()
    }
    if (e.key === 'End') {
      e.preventDefault()
      onChange(items[items.length - 1].id)
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[items.length - 1]?.focus()
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={cn('flex gap-1 overflow-x-auto border-b border-line no-scrollbar', className)}
    >
      {items.map((item) => {
        const selected = item.id === active
        return (
          <button
            key={item.id}
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={selected}
            aria-controls={`panel-${item.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={cn(
              'relative -mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 font-semibold transition-colors',
              size === 'sm' ? 'h-8 text-[12.5px]' : 'h-10 text-[13px]',
              selected
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-ink-soft hover:border-line-strong hover:text-ink',
            )}
          >
            {item.label}
            {typeof item.count === 'number' && (
              <span
                className={cn(
                  'rounded-xs px-1.5 py-0.5 text-[10px] font-bold',
                  selected ? 'bg-primary-50 text-primary-700' : 'bg-surface-sunken text-ink-soft',
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* ---------------------------------- Modal ---------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  tone = 'default',
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children?: React.ReactNode
  footer?: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  tone?: 'default' | 'danger'
}) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && ref.current) {
        const nodes = ref.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        )
        if (!nodes.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.setTimeout(() => {
      ref.current?.querySelector<HTMLElement>('button, input, textarea, select, a[href]')?.focus()
    }, 30)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-navy-950/55 backdrop-blur-[2px] animate-fade-in" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={cn(
          'relative max-h-[92vh] w-full overflow-hidden rounded-t-xl border border-line bg-white shadow-pop animate-fade-up sm:rounded-xl',
          widths[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 id={titleId} className={cn('text-[15px] font-semibold', tone === 'danger' ? 'text-danger-700' : 'text-ink')}>
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 max-w-lg text-caption text-ink-soft">
                {description}
              </p>
            )}
          </div>
          <IconButton label="Close dialog" onClick={onClose} size="sm">
            <X className="h-4 w-4" />
          </IconButton>
        </div>
        <div className="max-h-[62vh] overflow-y-auto px-5 py-4 scrollbar-thin">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface-sunken px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}

/* --------------------------------- Tooltip --------------------------------- */

export function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <span className="relative inline-flex">
      <span
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        {children}
      </span>
      {open && (
        <span
          role="tooltip"
          id={id}
          className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 w-max max-w-[240px] -translate-x-1/2 rounded-sm bg-navy-900 px-2 py-1 text-[11px] font-medium leading-snug text-white shadow-pop"
        >
          {label}
        </span>
      )}
    </span>
  )
}

/* --------------------------------- Progress -------------------------------- */

export function Progress({
  value,
  tone = 'primary',
  label,
  size = 'md',
  className,
}: {
  value: number
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'violet' | 'cyan'
  label?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const colors = {
    primary: 'bg-primary-600',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    danger: 'bg-danger-500',
    violet: 'bg-violet-500',
    cyan: 'bg-cyan-500',
  }
  const heights = { sm: 'h-1', md: 'h-1.5', lg: 'h-2' }
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div className={cn('w-full', className)}>
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className={cn('w-full overflow-hidden rounded-full bg-slate-200/80', heights[size])}
      >
        <div className={cn('h-full rounded-full transition-all duration-500', colors[tone])} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  )
}

/* -------------------------------- Feedback -------------------------------- */

export function Banner({
  tone = 'info',
  title,
  children,
  action,
  className,
  icon,
}: {
  tone?: 'info' | 'success' | 'warning' | 'danger' | 'violet'
  title?: string
  children?: React.ReactNode
  action?: React.ReactNode
  className?: string
  icon?: React.ReactNode
}) {
  const tones = {
    info: 'border-primary-100 bg-primary-50/60 text-primary-900',
    success: 'border-success-100 bg-success-50 text-success-700',
    warning: 'border-warning-100 bg-warning-50 text-warning-700',
    danger: 'border-danger-100 bg-danger-50 text-danger-700',
    violet: 'border-violet-100 bg-violet-50 text-violet-600',
  }
  const icons = { info: Info, success: CheckCircle2, warning: AlertTriangle, danger: AlertCircle, violet: Info }
  const Icon = icons[tone]
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-md border px-3.5 py-3', tones[tone], className)}>
      <span className="mt-0.5 shrink-0">{icon ?? <Icon className="h-4 w-4" aria-hidden="true" />}</span>
      <div className="min-w-0 flex-1 text-[13px] leading-relaxed">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5', 'text-ink-muted')}>{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact,
}: {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  compact?: boolean
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 text-center', compact ? 'py-8' : 'py-14')}>
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface-sunken text-ink-soft">
        {icon ?? <Search className="h-4 w-4" aria-hidden="true" />}
      </div>
      <p className="text-card font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-caption text-ink-soft">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse-soft rounded-sm bg-slate-200/80', className)} aria-hidden="true" />
}

export function ToastViewport() {
  const { toasts, dismissToast } = useApp()
  const tones = {
    success: { icon: CheckCircle2, cls: 'text-success-600' },
    error: { icon: AlertCircle, cls: 'text-danger-600' },
    warning: { icon: AlertTriangle, cls: 'text-warning-600' },
    info: { icon: Info, cls: 'text-primary-600' },
  }
  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(92vw,380px)] flex-col gap-2"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((t) => {
        const tone = tones[t.tone ?? 'info']
        const Icon = tone.icon
        return (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-lg border border-line bg-white p-3 shadow-pop animate-fade-up"
          >
            <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', tone.cls)} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-ink">{t.title}</p>
              {t.description && <p className="mt-0.5 text-caption text-ink-soft">{t.description}</p>}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-ink-faint hover:bg-slate-100 hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

/* ---------------------------------- Table ---------------------------------- */

export function Table({ children, className, label }: { children: React.ReactNode; className?: string; label: string }) {
  return (
    <div className="w-full overflow-x-auto scrollbar-thin">
      <table className={cn('w-full min-w-[640px] border-collapse text-left', className)} aria-label={label}>
        {children}
      </table>
    </div>
  )
}

export function Th({
  children,
  className,
  scope = 'col',
}: {
  children?: React.ReactNode
  className?: string
  scope?: 'col' | 'row'
}) {
  return (
    <th
      scope={scope}
      className={cn(
        'border-b border-line bg-surface-sunken/70 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-ink-soft',
        className,
      )}
    >
      {children}
    </th>
  )
}

export function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cn('border-b border-line px-4 py-3 align-middle text-[13px] text-ink-muted', className)}>{children}</td>
}

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  id,
  disabled,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: React.ReactNode
  description?: string
  id?: string
  disabled?: boolean
}) {
  const generated = useId()
  const inputId = id ?? generated
  return (
    <div className="flex items-start gap-2.5">
      <input
        id={inputId}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded-xs border-line-strong text-primary-600 accent-primary-600 focus:ring-primary-500"
      />
      <div className="min-w-0">
        <label htmlFor={inputId} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        {description && <p className="text-caption text-ink-soft">{description}</p>}
      </div>
    </div>
  )
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-1 overflow-x-auto no-scrollbar" aria-label="Progress">
      {steps.map((step, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={step} className="flex min-w-0 items-center gap-1">
            <span
              className={cn(
                'flex h-6 items-center gap-1.5 rounded-xs px-2 text-[11px] font-semibold',
                active && 'bg-primary-50 text-primary-700',
                done && 'text-success-700',
                !active && !done && 'text-ink-faint',
              )}
              aria-current={active ? 'step' : undefined}
            >
              <span
                className={cn(
                  'flex h-4 w-4 items-center justify-center rounded-full border text-[9px]',
                  done && 'border-success-500 bg-success-500 text-white',
                  active && 'border-primary-500 bg-primary-600 text-white',
                  !done && !active && 'border-line-strong',
                )}
              >
                {done ? <Check className="h-2.5 w-2.5" /> : i + 1}
              </span>
              <span className="whitespace-nowrap">{step}</span>
            </span>
            {i < steps.length - 1 && <span className="h-px w-4 shrink-0 bg-line-strong" aria-hidden="true" />}
          </li>
        )
      })}
    </ol>
  )
}
