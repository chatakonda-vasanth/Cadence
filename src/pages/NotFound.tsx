import { Link } from 'react-router-dom'
import { ArrowLeft, Compass, FileSearch } from 'lucide-react'
import { LinkButton } from '../components/ui'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-line bg-white text-ink-soft shadow-card">
          <Compass className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-wide text-ink-faint">404 · Not found</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">That record is not in this workspace</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
          The page or record may have been removed, or it belongs to a workspace you cannot access. This prototype only contains the
          demonstration workspace.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <LinkButton to="/app/dashboard" icon={<ArrowLeft className="h-3.5 w-3.5" />}>Back to dashboard</LinkButton>
          <LinkButton to="/app/meetings" variant="secondary" icon={<FileSearch className="h-3.5 w-3.5" />}>Browse meetings</LinkButton>
        </div>
        <p className="mt-4 text-[11px] text-ink-faint">
          Looking for the design reference? <Link to="/design-system" className="font-semibold text-primary-700 hover:underline">Open the design system</Link>.
        </p>
      </div>
    </div>
  )
}
