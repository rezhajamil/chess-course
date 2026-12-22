// Only `import type` here: scripts/check-endgames.mjs loads this file directly in Node.
import type { Chess, Square } from 'chess.js'
import type { AnalysisResult, Color } from '../types'
import type { Drill } from './drills'

export type Outcome = 'playing' | 'success' | 'failed'
export interface Verdict { outcome: Outcome; reason: string }

export const GOAL_LABEL: Record<Drill['goal'], string> = {
  mate: 'Skakmat',
  promote: 'Jadikan pion Menteri',
  draw: 'Tahan remis',
}

/** The player may be this many centipawns worse at the end of a "hold" drill and still pass. */
export const HOLD_MARGIN = 150

const PLAYING: Verdict = { outcome: 'playing', reason: '' }

function drawText(chess: Chess): string | null {
  if (chess.isStalemate()) return 'Remis karena tidak ada langkah yang bisa dijalankan.'
  if (chess.isThreefoldRepetition()) return 'Remis karena posisi berulang tiga kali.'
  if (chess.isInsufficientMaterial()) return 'Remis karena bidak yang tersisa tidak cukup untuk skakmat.'
  if (chess.isDraw()) return 'Remis karena 50 langkah berturut-turut tanpa pion bergerak atau bidak dimakan.'
  return null
}

/**
 * Where a drill stands. `playerMoves` = moves the player has made so far; `promoted` = the square of
 * the pawn the player promoted on their latest move, or null.
 * A drill with `holdMoves` stays 'playing' here: the screen asks the engine and uses `judgeHold`.
 */
export function judge(drill: Drill, chess: Chess, player: Color, playerMoves: number, promoted: string | null): Verdict {
  if (chess.isCheckmate()) {
    return chess.turn() === player
      ? { outcome: 'failed', reason: 'Raja Anda terkena skakmat. Coba lagi.' }
      : { outcome: 'success', reason: playerMoves === 1 ? 'Skakmat dalam 1 langkah.' : `Skakmat dalam ${playerMoves} langkah.` }
  }
  const draw = drawText(chess)
  if (drill.goal === 'draw') {
    return draw ? { outcome: 'success', reason: `${draw} Anda berhasil menahan remis.` } : PLAYING
  }
  if (draw) {
    const want = drill.goal === 'mate' ? 'skakmat' : 'menjadikan pion Menteri'
    return { outcome: 'failed', reason: `${draw} Sasaran latihan ini ${want}, jadi remis belum cukup. Coba lagi.` }
  }
  if (drill.goal === 'mate') return PLAYING

  // promote: judged once the computer has replied, so a new piece that is taken at once does not count
  const pieces = chess.board().flat().filter((p) => p !== null)
  const mine = pieces.filter((p) => p.color === player)
  if (promoted && chess.turn() === player && chess.get(promoted as Square)?.color === player) {
    return { outcome: 'success', reason: 'Pion Anda sampai di baris terakhir dan bidak barunya aman.' }
  }
  // With no pawn left the verdict waits for the computer's reply to a promotion, and then for the player's
  // own move, so they can still take back a piece that took the pawn or the new Menteri.
  if (mine.some((p) => p.type === 'p') || chess.turn() === player || promoted) return PLAYING
  // The computer gave up its last piece for the pawn: with a Menteri or Benteng left the player has won anyway.
  if (pieces.length - mine.length === 1 && mine.some((p) => p.type === 'q' || p.type === 'r')) {
    return { outcome: 'success', reason: 'Lawan terpaksa mengorbankan bidak terakhirnya untuk menghentikan pion Anda. Anda menang.' }
  }
  return { outcome: 'failed', reason: 'Pion Anda habis sebelum ada yang selamat menjadi Menteri. Coba lagi.' }
}

/** True when the player has made all the moves a "hold" drill asks for and the engine should now judge the position. */
export function holdDue(drill: Drill, playerMoves: number): boolean {
  return drill.goal === 'draw' && drill.holdMoves !== undefined && playerMoves >= drill.holdMoves
}

/** Verdict for a "hold" drill from the engine's view of the position (scores from White's point of view). */
// shortcut: trusts the engine's score, which has no endgame tables; a true fortress it scores above HOLD_MARGIN
// would be judged lost, so such a drill sets its own `holdMargin`.
export function judgeHold(drill: Drill, player: Color, a: Pick<AnalysisResult, 'cp' | 'mate'>): Verdict {
  const sign = player === 'w' ? 1 : -1
  const lost = a.mate !== null ? a.mate * sign < 0 : (a.cp ?? 0) * sign < -(drill.holdMargin ?? HOLD_MARGIN)
  return lost
    ? { outcome: 'failed', reason: `Anda sudah bertahan ${drill.holdMoves} langkah, tetapi menurut hitungan komputer posisi Anda sekarang sudah kalah. Coba lagi.` }
    : { outcome: 'success', reason: `Anda bertahan ${drill.holdMoves} langkah dan menurut hitungan komputer posisinya tetap seimbang. Remis berhasil ditahan.` }
}
