import { Chess } from 'chess.js'
import type { TrainingProgress } from '../training/progress'
import { uciOf } from '../training/position'
import type { Opening } from './openings'

type Progress = TrainingProgress['openings']

/** The position after the first `plies` moves of the line. */
export function positionAt(opening: Opening, plies: number): Chess {
  const chess = new Chess()
  for (const { san } of opening.line.slice(0, plies)) chess.move(san)
  return chess
}

/** The line's next move after `plies` moves, as UCI ("g1f3"); null once the line is over. */
export function expectedUci(opening: Opening, plies: number): string | null {
  const next = opening.line[plies]
  return next ? uciOf(positionAt(opening, plies).move(next.san)) : null
}

/** Who makes the move at index `ply` (0 = White's first move). */
export function moverAt(opening: Opening, ply: number): 'player' | 'opponent' {
  return (ply % 2 === 0 ? 'w' : 'b') === opening.side ? 'player' : 'opponent'
}

/** Whose turn it is after `plies` moves. */
export function turnAt(opening: Opening, plies: number): 'player' | 'opponent' | 'done' {
  return plies >= opening.line.length ? 'done' : moverAt(opening, plies)
}

/** How many moves of the line are the player's own. */
export function playerMoves(opening: Opening): number {
  return opening.line.filter((_, ply) => moverAt(opening, ply) === 'player').length
}

/** Test result as a rounded percent: moves found at the first try out of all the player's moves. */
export function score(firstTryRight: number, moves: number): number {
  return moves > 0 ? Math.round((100 * firstTryRight) / moves) : 0
}

/** New progress slice. `learned` is never taken back and only a better score replaces the best one. */
export function record(progress: Progress, id: string, result: { learned?: boolean; score?: number }): Progress {
  const old = progress[id] ?? { learned: false, best: 0 }
  return {
    ...progress,
    [id]: { learned: old.learned || !!result.learned, best: Math.max(old.best, result.score ?? 0) },
  }
}
