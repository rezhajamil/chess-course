import { useEffect, useRef, type CSSProperties } from 'react'
import { GRADE_LABEL, type Grade } from '../types'
import { toFigurine } from './figurine'

export interface MoveListProps {
  sans: string[]
  current?: number
  grades?: (Grade | undefined)[]
  onSelect?: (ply: number) => void
}

/** Moves in numbered pairs ("1. e4 e5"), pieces drawn as figurines. */
export function MoveList({ sans, current, grades, onSelect }: MoveListProps) {
  const root = useRef<HTMLOListElement>(null)

  // Centre the current move inside whatever box scrolls it (this list on a phone, the panel around
  // it on a wide screen). Not scrollIntoView: that would also drag the whole page to the list.
  useEffect(() => {
    const cur = root.current?.querySelector<HTMLElement>('[aria-current="true"]')
    for (let box = cur?.parentElement; cur && box && box !== document.body; box = box.parentElement) {
      const { overflowX, overflowY } = getComputedStyle(box)
      if (!/auto|scroll/.test(overflowX + overflowY)) continue
      const a = cur.getBoundingClientRect()
      const b = box.getBoundingClientRect()
      box.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2)
      box.scrollTop += a.top + a.height / 2 - (b.top + b.height / 2)
    }
  }, [current, sans.length])

  const move = (ply: number) => {
    if (ply >= sans.length) return null
    const grade = grades?.[ply]
    const shared = {
      className: ply === current ? 'mv cur' : 'mv',
      'data-ply': ply,
      'aria-current': ply === current ? ('true' as const) : undefined,
      style: grade && ({ '--g': `var(--${grade})` } as CSSProperties),
    }
    const body = (
      <>
        {grade && <span className="dot" data-testid="grade-dot" data-grade={grade} />}
        {toFigurine(sans[ply])}
        {grade && <span className="sr-only"> ({GRADE_LABEL[grade]})</span>}
      </>
    )
    return onSelect
      ? <button type="button" {...shared} onClick={() => onSelect(ply)}>{body}</button>
      : <span {...shared}>{body}</span>
  }

  return (
    <ol className="moves" data-testid="move-list" ref={root} aria-label="Daftar langkah">
      {sans.length === 0 && <li className="mute">Belum ada langkah.</li>}
      {Array.from({ length: Math.ceil(sans.length / 2) }, (_, i) => (
        <li className="pair" key={i}>
          <span className="num">{i + 1}.</span>
          {move(2 * i)}
          {move(2 * i + 1)}
        </li>
      ))}
    </ol>
  )
}
