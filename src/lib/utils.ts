import { DEMO_NOW } from './data'
import type { ApprovalState, Confidence, DecisionStatus, Priority, TaskStatus } from './types'

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function fmtDate(value?: string | null) {
  const d = parseDate(value)
  if (!d) return 'No date'
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

export function fmtShort(value?: string | null) {
  const d = parseDate(value)
  if (!d) return '—'
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`
}

export function fmtDateTime(value?: string | null) {
  const d = parseDate(value)
  if (!d) return '—'
  const hours = d.getHours()
  const mins = d.getMinutes().toString().padStart(2, '0')
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const h12 = hours % 12 === 0 ? 12 : hours % 12
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} · ${h12}:${mins} ${suffix}`
}

export function fmtTime(value?: string | null) {
  const d = parseDate(value)
  if (!d) return '—'
  const hours = d.getHours()
  const mins = d.getMinutes().toString().padStart(2, '0')
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const h12 = hours % 12 === 0 ? 12 : hours % 12
  return `${h12}:${mins} ${suffix}`
}

/** Whole days from the demonstration clock to the given date. Negative = overdue. */
export function daysUntil(value?: string | null) {
  const d = parseDate(value)
  if (!d) return null
  const a = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  const b = Date.UTC(DEMO_NOW.getFullYear(), DEMO_NOW.getMonth(), DEMO_NOW.getDate())
  return Math.round((a - b) / 86_400_000)
}

export type DeadlineState = 'overdue' | 'today' | 'soon' | 'later' | 'none' | 'complete'

export function deadlineState(value?: string | null, completed?: boolean): DeadlineState {
  if (completed) return 'complete'
  const days = daysUntil(value)
  if (days === null) return 'none'
  if (days < 0) return 'overdue'
  if (days === 0) return 'today'
  if (days <= 2) return 'soon'
  return 'later'
}

export function deadlineLabel(value?: string | null) {
  const days = daysUntil(value)
  if (days === null) return 'No deadline'
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  if (days === -1) return '1 day overdue'
  if (days < 0) return `${Math.abs(days)} days overdue`
  return `Due ${fmtShort(value)}`
}

export function relativeTime(value?: string | null) {
  const d = parseDate(value)
  if (!d) return '—'
  const diff = DEMO_NOW.getTime() - d.getTime()
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs} hr ago`
  const days = Math.round(hrs / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return fmtShort(value)
}

export function longDate(value?: string | null) {
  const d = parseDate(value)
  if (!d) return '—'
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

export const priorityStyles: Record<Priority, { label: string; className: string; dot: string }> = {
  Urgent: { label: 'Urgent', className: 'text-danger-700 bg-danger-50 border-danger-100', dot: 'bg-danger-500' },
  High: { label: 'High', className: 'text-warning-700 bg-warning-50 border-warning-100', dot: 'bg-warning-500' },
  Medium: { label: 'Medium', className: 'text-primary-700 bg-primary-50 border-primary-100', dot: 'bg-primary-500' },
  Low: { label: 'Low', className: 'text-ink-muted bg-surface-sunken border-line', dot: 'bg-ink-faint' },
}

export const statusStyles: Record<TaskStatus, { className: string; dot: string }> = {
  Backlog: { className: 'text-ink-muted bg-surface-sunken border-line', dot: 'bg-ink-faint' },
  'To Do': { className: 'text-navy-700 bg-slate-100 border-slate-200', dot: 'bg-slate-400' },
  'In Progress': { className: 'text-primary-700 bg-primary-50 border-primary-100', dot: 'bg-primary-500' },
  'In Review': { className: 'text-violet-600 bg-violet-50 border-violet-100', dot: 'bg-violet-500' },
  Completed: { className: 'text-success-700 bg-success-50 border-success-100', dot: 'bg-success-500' },
}

export const confidenceStyles: Record<Confidence, { className: string; description: string }> = {
  High: { className: 'text-success-700 bg-success-50 border-success-100', description: 'Explicit statement in the transcript' },
  Medium: { className: 'text-warning-700 bg-warning-50 border-warning-100', description: 'Implied or partially specified' },
  Low: { className: 'text-ink-muted bg-surface-sunken border-line', description: 'Weak signal — needs human review' },
}

export const approvalStyles: Record<ApprovalState, { label: string; className: string }> = {
  proposed: { label: 'Proposed by AI', className: 'text-violet-600 bg-violet-50 border-violet-100' },
  approved: { label: 'Approved', className: 'text-success-700 bg-success-50 border-success-100' },
  edited: { label: 'Edited & approved', className: 'text-primary-700 bg-primary-50 border-primary-100' },
  rejected: { label: 'Rejected', className: 'text-danger-700 bg-danger-50 border-danger-100' },
}

export const decisionStyles: Record<DecisionStatus, { label: string; className: string }> = {
  approved: { label: 'Approved', className: 'text-success-700 bg-success-50 border-success-100' },
  proposed: { label: 'Proposed', className: 'text-violet-600 bg-violet-50 border-violet-100' },
  superseded: { label: 'Superseded', className: 'text-ink-muted bg-surface-sunken border-line' },
  rejected: { label: 'Rejected', className: 'text-danger-700 bg-danger-50 border-danger-100' },
}

export function similarity(a: string, b: string) {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean)
  const A = new Set(norm(a))
  const B = new Set(norm(b))
  if (!A.size || !B.size) return 0
  let shared = 0
  A.forEach((w) => {
    if (B.has(w)) shared += 1
  })
  return shared / Math.max(A.size, B.size)
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function percent(value: number, total: number) {
  if (!total) return 0
  return Math.round((value / total) * 100)
}
