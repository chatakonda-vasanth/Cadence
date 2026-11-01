import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CloudUpload,
  FileAudio,
  FileText,
  FileVideo,
  Info,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react'
import { Badge, Banner, Button, Card, CardHeader, Checkbox, DemoTag, LinkButton, PageHeader, Progress, Select } from '../components/ui'
import { meetings, DEMO_DATE_LABEL } from '../lib/data'
import { cn, fmtDate } from '../lib/utils'
import { useApp } from '../lib/store'

type UploadState = 'empty' | 'selected' | 'uploading' | 'validated' | 'error' | 'processing'

const accepted = ['MP3', 'M4A', 'WAV', 'MP4', 'MOV', 'TXT', 'VTT', 'PDF', 'MD']

export default function Upload() {
  const [consent, setConsent] = useState(false)
  const [workspace, setWorkspace] = useState('p_v2')
  const [state, setState] = useState<UploadState>('empty')
  const [progress, setProgress] = useState(0)
  const [file, setFile] = useState<{ name: string; size: string; type: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { toast } = useApp()

  const sample = meetings[1]

  const startUpload = (name: string, sizeKb: number, type: string) => {
    setError(null)
    if (!consent) {
      setError('Confirm that everyone recorded consented before uploading. This is required in the demo flow as well.')
      setState('error')
      return
    }
    if (sizeKb > 500 * 1024) {
      setError('This file is larger than the 500 MB demonstration limit. Choose a smaller file or upload a transcript instead.')
      setState('error')
      return
    }
    setFile({ name, size: `${(sizeKb / 1024).toFixed(1)} MB`, type })
    setState('uploading')
    setProgress(0)
    let p = 0
    const timer = window.setInterval(() => {
      p += Math.random() * 18 + 6
      if (p >= 100) {
        window.clearInterval(timer)
        setProgress(100)
        setState('validated')
        toast({ tone: 'success', title: 'File validated', description: 'Consent confirmed. Ready for analysis.' })
      } else {
        setProgress(p)
      }
    }, 240)
  }

  const handleFiles = (files: FileList | null) => {
    if (!files || !files.length) return
    const f = files[0]
    const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
    const ok = ['mp3', 'm4a', 'wav', 'mp4', 'mov', 'txt', 'vtt', 'pdf', 'md'].includes(ext)
    if (!ok) {
      setError(`“${f.name}” is not a supported format. Use audio, video, transcript, PDF or text notes.`)
      setState('error')
      setFile({ name: f.name, size: `${(f.size / 1024).toFixed(0)} KB`, type: ext.toUpperCase() })
      return
    }
    startUpload(f.name, Math.max(1, Math.round(f.size / 1024)), ext.toUpperCase())
  }

  const loadSample = () => {
    if (!consent) {
      setError('Confirm recording consent first. The sample transcript is treated like any other upload.')
      return
    }
    startUpload('v2-launch-readiness-2026-10-28.txt', 11.4 * 1024, 'TXT')
  }

  const reset = () => {
    setState('empty')
    setFile(null)
    setProgress(0)
    setError(null)
  }

  const fileIcon = (type?: string) => {
    if (!type) return FileText
    if (['MP3', 'M4A', 'WAV'].includes(type)) return FileAudio
    if (['MP4', 'MOV'].includes(type)) return FileVideo
    return FileText
  }
  const FileIcon = fileIcon(file?.type)

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <>
            <DemoTag />
            <span className="text-caption text-ink-soft">Prototype upload · no file leaves this browser</span>
          </>
        }
        title="Upload a meeting"
        description="Bring a recording, transcript or notes. Cadence validates the file, confirms consent and turns the conversation into reviewable execution."
        actions={
          <LinkButton to="/app/processing?meeting=m2" variant="secondary" icon={<Sparkles className="h-3.5 w-3.5" />}>
            Preview processing
          </LinkButton>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="1 · Recording consent"
              description="Cadence will not process a conversation without an explicit consent confirmation."
            />
            <div className="px-5 py-4">
              <div className="rounded-md border border-warning-100 bg-warning-50/60 p-3 text-[12px] leading-relaxed text-warning-900">
                <p className="flex items-center gap-1.5 font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Recording-consent reminder
                </p>
                <p className="mt-1 text-warning-900/80">
                  Confirm that every participant was informed the meeting would be recorded or transcribed, and that your
                  organization&apos;s policy permits AI processing. In this prototype no audio, transcript or personal data is
                  stored or transmitted.
                </p>
              </div>
              <div className="mt-3">
                <Checkbox
                  id="consent"
                  checked={consent}
                  onChange={(v) => {
                    setConsent(v)
                    if (v && state === 'error' && error?.includes('consent')) setError(null)
                  }}
                  label="I confirm all participants consented to recording and AI processing."
                  description="Required before a file can be accepted. Recorded in the audit trail in a production deployment."
                />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="2 · Upload source"
              description="Audio, video, transcript, PDF or text notes. One file per meeting."
              action={<Badge tone="neutral">Max 500 MB</Badge>}
            />
            <div className="p-4 sm:p-5">
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  handleFiles(e.dataTransfer.files)
                }}
                className={cn(
                  'relative rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors',
                  dragging ? 'border-primary-400 bg-primary-50/60' : 'border-line-strong bg-surface-sunken/50',
                  state === 'error' && 'border-danger-300 bg-danger-50/30',
                )}
              >
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-white text-primary-600 shadow-sm">
                  <CloudUpload className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-[13.5px] font-semibold text-ink">Drag and drop a meeting file here</p>
                <p className="mt-1 text-[12px] text-ink-soft">or choose a file from your computer</p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <Button variant="secondary" onClick={() => inputRef.current?.click()} icon={<CloudUpload className="h-3.5 w-3.5" />}>
                    Choose file
                  </Button>
                  <Button variant="subtle" onClick={loadSample} icon={<Sparkles className="h-3.5 w-3.5" />}>
                    Use sample transcript
                  </Button>
                </div>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".mp3,.m4a,.wav,.mp4,.mov,.txt,.vtt,.pdf,.md"
                  className="sr-only"
                  aria-label="Choose a meeting file to upload"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <p className="mt-4 text-[10.5px] text-ink-faint">
                  Accepted: {accepted.join(' · ')} — transcripts are the fastest and most accurate source.
                </p>
              </div>

              {error && (
                <div className="mt-3">
                  <Banner
                    tone="danger"
                    title="File not accepted"
                    action={<Button size="sm" variant="secondary" onClick={reset} icon={<RotateCcw className="h-3 w-3" />}>Retry</Button>}
                  >
                    {error}
                  </Banner>
                </div>
              )}

              {file && state !== 'error' && (
                <div className="mt-3 rounded-md border border-line bg-white p-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-primary-50 text-primary-700">
                      <FileIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[12.5px] font-semibold text-ink">{file.name}</p>
                          <p className="text-[11px] text-ink-soft">
                            {file.type} · {file.size}
                          </p>
                        </div>
                        {state === 'validated' ? (
                          <Badge tone="success" icon={<CheckCircle2 className="h-3 w-3" />}>Validated</Badge>
                        ) : (
                          <Badge tone="primary">Uploading {Math.round(progress)}%</Badge>
                        )}
                      </div>
                      {state === 'uploading' && (
                        <div className="mt-2">
                          <Progress value={progress} label="Upload progress" />
                          <p className="mt-1 text-[10.5px] text-ink-soft">Simulated transfer — nothing is uploaded in this prototype.</p>
                        </div>
                      )}
                      {state === 'validated' && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <p className="text-[10.5px] text-success-700">File readable · duration detected · consent recorded</p>
                          <button onClick={reset} className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-ink-soft hover:text-danger-600">
                            <Trash2 className="h-3 w-3" aria-hidden="true" /> Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="3 · Route to a project" description="Analysis output is scoped to this project and workspace." />
            <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
              <div>
                <label htmlFor="workspace" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Workspace
                </label>
                <Select id="workspace" defaultValue="northwind">
                  <option value="northwind">Northwind Labs (current)</option>
                </Select>
                <p className="mt-1 text-[11px] text-ink-soft">Cross-workspace records are not visible. Demonstrated access boundary.</p>
              </div>
              <div>
                <label htmlFor="project" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Project
                </label>
                <Select id="project" value={workspace} onChange={(e) => setWorkspace(e.target.value)}>
                  <option value="p_v2">V2 Product Launch</option>
                  <option value="p_helio">Helio Workspace Migration</option>
                  <option value="p_hiring">Q4 Hiring Plan</option>
                </Select>
                <p className="mt-1 text-[11px] text-ink-soft">Only projects you can access appear in this list.</p>
              </div>
            </div>
            <div className="border-t border-line bg-surface-sunken/50 px-5 py-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-1.5 text-[11px] text-ink-soft">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Files are validated locally. AI analysis is simulated in this prototype.
                </p>
                <Button
                  disabled={state !== 'validated'}
                  onClick={() => navigate('/app/processing?meeting=m2')}
                  iconRight={<ArrowRight className="h-3.5 w-3.5" />}
                  title={state !== 'validated' ? 'Upload and validate a file first' : undefined}
                >
                  Start AI analysis
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Sample scenario" description="The transcript behind the end-to-end demo." />
            <div className="px-5 py-4">
              <p className="text-[12.5px] font-semibold text-ink">{sample.title}</p>
              <p className="mt-0.5 text-[11px] text-ink-soft">
                {fmtDate(sample.date)} · {sample.duration} · {sample.participants.length} participants
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone="warning">Contains a date conflict</Badge>
                <Badge tone="violet">5 proposed actions</Badge>
              </div>
              <div className="mt-3 rounded-md border border-line bg-surface-sunken/60 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Transcript excerpt</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">
                  “I am proposing we move the V2 launch to November fifteenth. That gives four days of buffer after testing and keeps
                  the migration date unchanged.”
                </p>
                <p className="mt-1.5 text-[10.5px] text-ink-faint">Marcus Alvi · 00:05:12 · Topic: Launch date</p>
              </div>
              <Button variant="secondary" className="mt-3 w-full" onClick={loadSample} icon={<Sparkles className="h-3.5 w-3.5" />}>
                Load sample & analyze
              </Button>
              {!consent && <p className="mt-2 text-center text-[10.5px] text-ink-faint">Consent confirmation required first.</p>}
            </div>
          </Card>

          <Card>
            <CardHeader title="Upload guidance" description="Secure handling expectations for a production system." />
            <ul className="space-y-2.5 px-5 py-4">
              {[
                'Confirm consent and retention policy before recording is uploaded.',
                'Prefer transcripts for accuracy; audio adds speaker diarization risk.',
                'Do not upload recordings containing regulated data you are not cleared to process.',
                'Files are scanned and validated before analysis; failures are shown with a retry path.',
                'Production uploads would be encrypted in transit and at rest, with tenant-scoped access.',
              ].map((g) => (
                <li key={g} className="flex gap-2 text-[11.5px] leading-relaxed text-ink-muted">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-500" aria-hidden="true" />
                  {g}
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-5 py-3">
              <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
                <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                This prototype does not implement upload, storage, scanning or encryption. The validation and progress states are
                demonstrations of intended UX.
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader title="Recent uploads" description="Demonstration history." />
            <ul className="divide-y divide-line">
              {[
                { name: 'V2 Launch Readiness — Weekly Sync', meta: `Transcript · ${DEMO_DATE_LABEL.split(' ·')[0]}`, status: 'Needs review', tone: 'warning' as const },
                { name: 'Helio Migration — Customer Readiness', meta: 'Transcript · 24 Oct', status: 'Ready', tone: 'success' as const },
                { name: 'Pricing & Packaging Working Session', meta: 'Transcript · 22 Oct', status: 'Ready', tone: 'success' as const },
                { name: 'Q4 Hiring Plan — audio.mp4', meta: 'Video · 18 Oct', status: 'Failed validation', tone: 'danger' as const },
              ].map((u) => (
                <li key={u.name} className="flex items-start justify-between gap-2 px-5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-medium text-ink">{u.name}</p>
                    <p className="text-[10.5px] text-ink-soft">{u.meta}</p>
                  </div>
                  <Badge tone={u.tone}>{u.status}</Badge>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-5 py-2.5">
              <p className="flex items-center gap-1.5 text-[10.5px] text-ink-faint">
                <XCircle className="h-3 w-3" aria-hidden="true" />
                Failed uploads remain listed so nothing is silently lost.
              </p>
            </div>
          </Card>

          <div className="rounded-md border border-dashed border-line-strong px-3 py-2.5">
            <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-ink-faint">
              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
              Demo environment. Do not upload real confidential recordings.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
