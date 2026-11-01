import { cn } from '../lib/utils'

type Point = { label: string; value: number }

function DataTable({ data, unit = '' }: { data: Point[]; unit?: string }) {
  return (
    <table className="sr-only">
      <caption>Chart data</caption>
      <thead>
        <tr>
          <th scope="col">Period</th>
          <th scope="col">Value</th>
        </tr>
      </thead>
      <tbody>
        {data.map((d) => (
          <tr key={d.label}>
            <td>{d.label}</td>
            <td>
              {d.value}
              {unit}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function BarChart({
  data,
  height = 150,
  tone = 'primary',
  unit = '',
  label,
  className,
}: {
  data: Point[]
  height?: number
  tone?: 'primary' | 'violet' | 'cyan' | 'success'
  unit?: string
  label: string
  className?: string
}) {
  const max = Math.max(...data.map((d) => d.value), 1)
  const colors = {
    primary: '#2559E6',
    violet: '#7C3AED',
    cyan: '#0891B2',
    success: '#059669',
  }
  return (
    <figure className={cn('w-full', className)} aria-label={label}>
      <div className="flex items-end gap-2" style={{ height }}>
        {data.map((d) => {
          const pct = Math.max(4, (d.value / max) * 100)
          return (
            <div key={d.label} className="group flex h-full flex-1 flex-col justify-end gap-1.5">
              <span className="text-center text-[10px] font-semibold text-ink-soft opacity-0 transition-opacity group-hover:opacity-100">
                {d.value}
                {unit}
              </span>
              <div
                className="w-full rounded-t-xs transition-opacity hover:opacity-80"
                style={{ height: `${pct}%`, backgroundColor: colors[tone], minHeight: 3 }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-2 border-t border-line pt-2">
        {data.map((d) => (
          <span key={d.label} className="flex-1 text-center text-[10px] font-medium text-ink-faint">
            {d.label}
          </span>
        ))}
      </div>
      <DataTable data={data} unit={unit} />
    </figure>
  )
}

export function AreaChart({
  data,
  height = 170,
  label,
  unit = '%',
  color = '#2559E6',
}: {
  data: Point[]
  height?: number
  label: string
  unit?: string
  color?: string
}) {
  const width = 520
  const pad = { top: 12, right: 8, bottom: 22, left: 26 }
  const max = 100
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const points = data.map((d, i) => {
    const x = pad.left + (i / Math.max(data.length - 1, 1)) * innerW
    const y = pad.top + innerH - (d.value / max) * innerH
    return { ...d, x, y }
  })
  const line = points.map((p) => `${p.x},${p.y}`).join(' ')
  const area = `${pad.left},${pad.top + innerH} ${line} ${pad.left + innerW},${pad.top + innerH}`
  const gridLines = [0, 25, 50, 75, 100]

  return (
    <figure className="w-full" aria-label={label}>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }} role="img" aria-label={label}>
        <title>{label}</title>
        {gridLines.map((g) => {
          const y = pad.top + innerH - (g / 100) * innerH
          return (
            <g key={g}>
              <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="#E9EEF6" strokeWidth="1" />
              <text x={pad.left - 6} y={y + 3} textAnchor="end" fontSize="9" fill="#8C9AAF">
                {g}
              </text>
            </g>
          )
        })}
        <polygon points={area} fill={color} opacity="0.08" />
        <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="3" fill="#fff" stroke={color} strokeWidth="2" />
            <text x={p.x} y={height - 6} textAnchor="middle" fontSize="9" fill="#8C9AAF">
              {p.label}
            </text>
            {(i === points.length - 1 || i === 0) && (
              <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize="9" fontWeight="600" fill="#334155">
                {p.value}
                {unit}
              </text>
            )}
          </g>
        ))}
      </svg>
      <DataTable data={data} unit={unit} />
    </figure>
  )
}

export function Donut({
  segments,
  centerValue,
  centerLabel,
  size = 132,
  label,
}: {
  segments: { label: string; value: number; color: string }[]
  centerValue: string
  centerLabel: string
  size?: number
  label: string
}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1
  const radius = 54
  const circumference = 2 * Math.PI * radius
  let offset = 0
  return (
    <figure className="flex items-center gap-5" aria-label={label}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90" role="img" aria-label={label}>
          <title>{label}</title>
          <circle cx="66" cy="66" r={radius} fill="none" stroke="#EEF2F8" strokeWidth="12" />
          {segments.map((s) => {
            const len = (s.value / total) * circumference
            const dash = `${len} ${circumference - len}`
            const el = (
              <circle
                key={s.label}
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke={s.color}
                strokeWidth="12"
                strokeDasharray={dash}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
              />
            )
            offset += len
            return el
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[19px] font-bold leading-none text-ink">{centerValue}</span>
          <span className="mt-1 max-w-[76px] text-[10px] font-medium leading-tight text-ink-soft">{centerLabel}</span>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-[12px]">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: s.color }} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-ink-muted">{s.label}</span>
            <span className="font-semibold text-ink">{s.value}</span>
          </li>
        ))}
      </ul>
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {segments.map((s) => (
            <tr key={s.label}>
              <th scope="row">{s.label}</th>
              <td>{s.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

export function WorkloadBars({
  data,
  max,
  label,
  unit = ' tasks',
}: {
  data: { label: string; value: number; tone?: string }[]
  max?: number
  label: string
  unit?: string
}) {
  const ceiling = max ?? Math.max(...data.map((d) => d.value), 1)
  return (
    <figure aria-label={label} className="space-y-2.5">
      {data.map((d) => (
        <div key={d.label} className="grid grid-cols-[88px_1fr_28px] items-center gap-3">
          <span className="truncate text-[12px] font-medium text-ink-muted">{d.label}</span>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full"
              style={{ width: `${(d.value / ceiling) * 100}%`, backgroundColor: d.tone ?? '#2559E6' }}
            />
          </div>
          <span className="text-right text-[11px] font-semibold text-ink">{d.value}</span>
        </div>
      ))}
      <figcaption className="sr-only">
        {label}. {data.map((d) => `${d.label}: ${d.value}${unit}`).join('. ')}
      </figcaption>
    </figure>
  )
}

export function Sparkline({ values, color = '#2559E6', label }: { values: number[]; color?: string; label: string }) {
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const points = values
    .map((v, i) => {
      const x = (i / Math.max(values.length - 1, 1)) * 100
      const y = 28 - ((v - min) / Math.max(max - min, 1)) * 24
      return `${x},${y}`
    })
    .join(' ')
  return (
    <svg viewBox="0 0 100 32" className="h-8 w-full" role="img" aria-label={label} preserveAspectRatio="none">
      <title>{label}</title>
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
