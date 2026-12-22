import { useId, type MouseEvent } from 'react'
import type { Grade } from '../types'

export interface EvalGraphProps {
  points: number[] // White's win chance (0..100) per position: N+1 values for N moves
  current: number // index into points
  marks: { index: number; grade: Grade }[]
  onSelect(i: number): void
}

const W = 300
const H = 60
const PAD = 4

export function EvalGraph({ points, current, marks, onSelect }: EvalGraphProps) {
  const captionId = useId()
  const last = Math.max(points.length - 1, 1)
  const x = (i: number) => (i / last) * W
  const y = (pct: number) => PAD + (1 - pct / 100) * (H - 2 * PAD) // top = White

  const pick = (e: MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    if (!box.width || points.length === 0) return
    const share = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width))
    onSelect(Math.round(share * (points.length - 1)))
  }

  return (
    <figure className="graph" data-testid="eval-graph">
      <figcaption id={captionId} className="mute">
        Siapa yang unggul sepanjang permainan (atas = Putih)
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={captionId} onClick={pick}>
        <rect width={W} height={H} rx="4" fill="#161c25" />
        <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="#465468" strokeDasharray="3 3" />
        {current >= 0 && current < points.length && (
          <line className="cursor" x1={x(current)} y1="0" x2={x(current)} y2={H} stroke="#4f8fd9" strokeWidth="1.5" />
        )}
        <polyline
          fill="none"
          stroke="#e9eef4"
          strokeWidth="2"
          strokeLinejoin="round"
          points={points.map((p, i) => `${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(' ')}
        />
        {marks.map((m) => (
          <circle key={m.index} className={`g-${m.grade}`} cx={x(m.index)} cy={y(points[m.index] ?? 50)} r="4" />
        ))}
      </svg>
    </figure>
  )
}
