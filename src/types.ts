export type Color = 'w' | 'b'
export type Level = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
export type GameResult = 'white' | 'black' | 'draw'
export type EndReason = 'checkmate' | 'resign' | 'stalemate' | 'repetition' | 'fifty-move' | 'insufficient'
export type Grade = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder'

export const GRADES: Grade[] = ['best', 'good', 'inaccuracy', 'mistake', 'blunder']
export const GRADE_LABEL: Record<Grade, string> = {
  best: 'Terbaik', good: 'Bagus', inaccuracy: 'Kurang tepat', mistake: 'Keliru', blunder: 'Blunder',
}

/** One game. `moves` are UCI strings ("e2e4", "e7e8q") from the standard start position. */
export interface GameRecord {
  id: string
  startedAt: number
  playerColor: Color
  level: Level
  moves: string[]
  result: GameResult | null      // null while in progress
  endReason: EndReason | null
  review?: Review
}

/** Engine output, always from White's point of view (positive = good for White). */
export interface AnalysisResult {
  cp: number | null              // centipawns, null when mate is set
  mate: number | null            // moves to mate; >0 White mates, <0 Black mates
  bestMove: string               // UCI
  pv: string[]                   // UCI, starts with bestMove
}

export interface Engine {
  bestMove(fen: string, level: Level): Promise<string>
  analyse(fen: string, depth: number): Promise<AnalysisResult>
  dispose(): void
}

export interface ReviewedMove {
  ply: number                    // 0-based index into GameRecord.moves
  color: Color
  uci: string
  san: string                    // plain SAN, e.g. "Ng5"
  fenBefore: string
  fenAfter: string
  whiteWinPctBefore: number      // 0..100, best play from fenBefore
  whiteWinPctAfter: number       // 0..100, best play from fenAfter
  loss: number                   // win% lost by the mover, >= 0
  grade: Grade
  accuracy: number               // 0..100
  bestUci: string | null         // engine best move in fenBefore
  bestSan: string | null
  bestLine: string[]             // SAN, up to 6 plies, engine line from fenBefore
  playedLine: string[]           // SAN, up to 6 plies, engine line from fenAfter (the reply)
  note: string                   // automatic one-line Indonesian sentence
  ai?: string                    // Claude explanation
}

export interface Review {
  moves: ReviewedMove[]
  accuracy: Record<Color, number>
  counts: Record<Color, Record<Grade, number>>
  lessons?: string[]             // 3 takeaways from Claude
}

export interface Settings {
  apiKey: string                 // '' when not set
  lastLevel: Level
  lastColor: Color | 'random'
}
