import { Chess } from 'chess.js'
import type { Color, EndReason, GameRecord, GameResult, Level } from '../types'

export function newGame(playerColor: Color, level: Level): GameRecord {
  return {
    id: crypto.randomUUID(), startedAt: Date.now(), playerColor, level,
    moves: [], result: null, endReason: null,
  }
}

export function chessAt(moves: string[]): Chess {
  const chess = new Chess()
  for (const uci of moves) {
    try {
      chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
    } catch {
      throw new Error(`illegal move: ${uci}`)
    }
  }
  return chess
}

export const fenOf = (moves: string[]): string => chessAt(moves).fen()
export const turnOf = (moves: string[]): Color => chessAt(moves).turn()
export const sanList = (moves: string[]): string[] => chessAt(moves).history()
export const inCheck = (moves: string[]): boolean => chessAt(moves).inCheck()

export function legalDests(moves: string[]): Map<string, string[]> {
  const chess = chessAt(moves)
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

export function needsPromotion(moves: string[], from: string, to: string): boolean {
  return chessAt(moves).moves({ verbose: true })
    .some((m) => m.from === from && m.to === to && m.promotion !== undefined)
}

function ending(chess: Chess): Pick<GameRecord, 'result' | 'endReason'> {
  if (chess.isCheckmate()) {
    // The side to move is the one that got mated.
    return { result: chess.turn() === 'w' ? 'black' : 'white', endReason: 'checkmate' }
  }
  const endReason: EndReason | null =
    chess.isStalemate() ? 'stalemate'
    : chess.isThreefoldRepetition() ? 'repetition'
    : chess.isInsufficientMaterial() ? 'insufficient'
    : chess.isDraw() ? 'fifty-move'
    : null
  return { result: endReason ? 'draw' : null, endReason }
}

export function applyMove(g: GameRecord, uci: string): GameRecord {
  if (g.result !== null) throw new Error('game is over')
  const moves = [...g.moves, uci]
  return { ...g, moves, ...ending(chessAt(moves)) }
}

export function undoPlayerMove(g: GameRecord): GameRecord {
  if (g.result !== null) return g
  // White's plies sit at even indexes, Black's at odd ones.
  const parity = g.playerColor === 'w' ? 0 : 1
  let last = g.moves.length - 1
  if (last % 2 !== parity) last--
  return last < 0 ? g : { ...g, moves: g.moves.slice(0, last) }
}

export function resign(g: GameRecord): GameRecord {
  const result: GameResult = g.playerColor === 'w' ? 'black' : 'white'
  return { ...g, result, endReason: 'resign' }
}

export function lastMoveSquares(moves: string[]): [string, string] | null {
  const uci = moves.at(-1)
  return uci ? [uci.slice(0, 2), uci.slice(2, 4)] : null
}
