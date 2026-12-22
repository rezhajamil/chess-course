import type { Color } from '../types'

export interface EvalBarProps {
  whitePct: number
  orientation: Color
}

/** Thin vertical bar beside the board: White's share grows from the side White sits on. */
export function EvalBar({ whitePct, orientation }: EvalBarProps) {
  const pct = Math.round(Math.min(100, Math.max(0, whitePct)))
  const label = pct === 50 ? 'Seimbang' : pct > 50 ? `Putih unggul ${pct}%` : `Hitam unggul ${100 - pct}%`
  return (
    <div className={`evalbar${orientation === 'b' ? ' flip' : ''}`} role="img" aria-label={label} title={label}>
      <i style={{ height: `${pct}%` }} />
    </div>
  )
}
