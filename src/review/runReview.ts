import { Chess } from 'chess.js'
import type { Engine, GameRecord, Review, ReviewedMove } from '../types'
import { accuracyFor, gradeFor, lossFor, noteFor, summarize, toFigurine, whiteWinPct } from './classify'

export const REVIEW_DEPTH = 14
const MAX_LINE = 6

interface Position {
  fen: string
  whitePct: number
  bestMove: string | null
  pv: string[]
}

const parseUci = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })

/** UCI line → SAN, up to MAX_LINE plies, stopping silently at the first illegal move. */
function sanLine(fen: string, pv: string[]): string[] {
  const chess = new Chess(fen)
  const out: string[] = []
  for (const uci of pv.slice(0, MAX_LINE)) {
    try {
      out.push(chess.move(parseUci(uci)).san)
    } catch {
      break
    }
  }
  return out
}

export async function runReview(
  engine: Pick<Engine, 'analyse'>,
  game: GameRecord,
  onProgress?: (done: number, total: number) => void,
): Promise<Review> {
  const total = game.moves.length + 1
  // One board replayed through the whole game, so repetition and fifty-move draws are seen.
  const chess = new Chess()
  const positions: Position[] = []
  const sans: string[] = []

  for (let i = 0; i < total; i++) {
    if (i > 0) sans.push(chess.move(parseUci(game.moves[i - 1])).san)
    const fen = chess.fen()
    if (chess.isGameOver()) {
      // checkmate: the side to move has lost; every other ending is a draw
      const whitePct = chess.isCheckmate() ? (chess.turn() === 'w' ? 0 : 100) : 50
      positions.push({ fen, whitePct, bestMove: null, pv: [] })
    } else {
      const a = await engine.analyse(fen, REVIEW_DEPTH)
      positions.push({ fen, whitePct: whiteWinPct(a), bestMove: a.bestMove || null, pv: a.pv })
    }
    onProgress?.(i + 1, total)
  }

  const moves = game.moves.map((uci, ply): ReviewedMove => {
    const before = positions[ply]
    const after = positions[ply + 1]
    const color = ply % 2 === 0 ? 'w' : 'b'
    const loss = lossFor(color, before.whitePct, after.whitePct)
    const grade = gradeFor(loss, uci === before.bestMove)
    const bestSan = before.bestMove ? (sanLine(before.fen, [before.bestMove])[0] ?? null) : null
    return {
      ply,
      color,
      uci,
      san: sans[ply],
      fenBefore: before.fen,
      fenAfter: after.fen,
      whiteWinPctBefore: before.whitePct,
      whiteWinPctAfter: after.whitePct,
      loss,
      grade,
      accuracy: accuracyFor(loss),
      bestUci: before.bestMove,
      bestSan,
      bestLine: sanLine(before.fen, before.pv),
      playedLine: sanLine(after.fen, after.pv),
      note: noteFor(grade, bestSan && toFigurine(bestSan)),
    }
  })

  return { moves, ...summarize(moves) }
}
