import type { Chess, Move } from 'chess.js'

/** Helpers for a chess.js position that did not start from the standard start (puzzles, drills, lessons). */

export const uciOf = (m: Pick<Move, 'from' | 'to' | 'promotion'>): string => m.from + m.to + (m.promotion ?? '')

/** Legal targets per square, in the shape the Board wants. Empty once the game is over. */
export function destsOf(chess: Chess): Map<string, string[]> {
  const dests = new Map<string, string[]>()
  // A drawn position (repetition, fifty moves) still has legal moves in chess.js, so check explicitly.
  if (chess.isGameOver()) return dests
  for (const m of chess.moves({ verbose: true })) {
    const tos = dests.get(m.from) ?? []
    if (!tos.includes(m.to)) tos.push(m.to) // the four promotion choices share one square
    dests.set(m.from, tos)
  }
  return dests
}

export function isPromotion(chess: Chess, from: string, to: string): boolean {
  return chess.moves({ verbose: true }).some((m) => m.from === from && m.to === to && m.promotion !== undefined)
}

/** Plays a UCI move ("e2e4", "e7e8q") on `chess`. Throws when it is not legal. */
export function playUci(chess: Chess, uci: string): Move {
  return chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
}
