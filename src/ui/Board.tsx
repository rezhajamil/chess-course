import { useEffect, useRef } from 'react'
import { Chessground } from 'chessground'
import type { Api } from 'chessground/api'
import type { Config } from 'chessground/config'
import type { Dests, Key } from 'chessground/types'
import 'chessground/assets/chessground.base.css'
import 'chessground/assets/chessground.cburnett.css'
import type { Color } from '../types'

export interface BoardProps {
  fen: string
  orientation: Color
  turn: Color
  dests?: Map<string, string[]>        // omitted → view only
  movableColor?: Color                  // who may move (the player)
  lastMove?: [string, string] | null
  check?: boolean
  arrow?: { from: string; to: string } | null      // drawn in blue
  arrows?: [string, string][]                       // more blue arrows, [from, to] (lessons)
  marks?: string[]                                  // squares circled in yellow (lessons)
  badMove?: [string, string] | null                 // squares tinted red (review)
  onMove?: (from: string, to: string) => void
}

const side = (c: Color) => (c === 'w' ? 'white' : 'black')

function toConfig(p: BoardProps): Config {
  const canMove = p.dests !== undefined
  return {
    fen: p.fen,
    orientation: side(p.orientation),
    turnColor: side(p.turn),
    check: !!p.check, // true = the king of the side to move
    lastMove: p.lastMove ? (p.lastMove as Key[]) : undefined,
    movable: {
      free: false,
      color: canMove ? side(p.movableColor ?? p.turn) : undefined,
      dests: canMove ? (p.dests as Dests) : new Map(),
    },
    highlight: {
      custom: p.badMove
        ? new Map([[p.badMove[0] as Key, 'bad-from'], [p.badMove[1] as Key, 'bad-to']])
        : undefined,
    },
    drawable: {
      autoShapes: [
        ...[...(p.arrow ? [[p.arrow.from, p.arrow.to]] : []), ...(p.arrows ?? [])]
          .map(([from, to]) => ({ orig: from as Key, dest: to as Key, brush: 'blue' })),
        ...(p.marks ?? []).map((sq) => ({ orig: sq as Key, brush: 'yellow' })), // no dest = a circle
      ],
    },
  }
}

/** Thin wrapper over chessground: created once, then kept in step with the props. */
export function Board(props: BoardProps) {
  const el = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const latest = useRef(props)

  useEffect(() => {
    const first = toConfig(latest.current) // start on the real position so nothing flies in from the start squares
    const cg = Chessground(el.current!, {
      ...first,
      // Not `viewOnly`: chessground only wires up pointer events at creation, so a board
      // that starts view-only could never become playable. No movable colour does the same job.
      premovable: { enabled: false },
      drawable: { ...first.drawable, enabled: false, visible: true },
      animation: { enabled: !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, duration: 200 },
      movable: {
        ...first.movable,
        showDests: true,
        events: { after: (from, to) => latest.current.onMove?.(from, to) },
      },
    })
    Object.assign(cg.state.drawable.brushes.blue, { color: '#2f6fd0', opacity: 1 })
    api.current = cg
    return () => {
      cg.destroy()
      api.current = null
    }
  }, [])

  // Every render, on purpose: chessground moves the piece itself as soon as it is dropped, so
  // when the parent does not accept the move (promotion cancelled) the same props must put it back.
  useEffect(() => {
    latest.current = props
    api.current?.set(toConfig(props))
  })

  return (
    <div className="board" role="group" aria-label="Papan catur">
      <div ref={el} />
    </div>
  )
}
