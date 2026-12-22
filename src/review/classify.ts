import type { Color, Grade, Review, ReviewedMove } from '../types'

export function whiteWinPct(a: { cp: number | null; mate: number | null }): number {
  if (a.mate !== null && a.mate > 0) return 100
  if (a.mate !== null && a.mate < 0) return 0
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * (a.cp ?? 0))) - 1)
}

export function lossFor(color: Color, whiteBefore: number, whiteAfter: number): number {
  const drop = color === 'w' ? whiteBefore - whiteAfter : whiteAfter - whiteBefore
  return Math.max(0, drop)
}

export function gradeFor(loss: number, playedIsBest: boolean): Grade {
  if (playedIsBest || loss < 2) return 'best'
  if (loss < 10) return 'good'
  if (loss < 20) return 'inaccuracy'
  if (loss < 30) return 'mistake'
  return 'blunder'
}

export function accuracyFor(loss: number): number {
  return Math.min(100, Math.max(0, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669))
}

const NOTE: Record<Grade, string> = {
  best: 'Ini langkah terbaik di posisi ini.',
  good: 'Langkah yang bagus.',
  inaccuracy: 'Kurang tepat.',
  mistake: 'Langkah ini keliru.',
  blunder: 'Langkah ini merugikan besar.',
}

export function noteFor(grade: Grade, bestSanFigurine: string | null): string {
  const suggest = bestSanFigurine && grade !== 'best' && grade !== 'good'
  return suggest ? `${NOTE[grade]} Lebih baik ${bestSanFigurine}.` : NOTE[grade]
}

export function summarize(moves: ReviewedMove[]): Pick<Review, 'accuracy' | 'counts'> {
  const side = (color: Color) => {
    const mine = moves.filter((m) => m.color === color)
    const counts: Record<Grade, number> = { best: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 }
    for (const m of mine) counts[m.grade]++
    const mean = mine.length ? mine.reduce((sum, m) => sum + m.accuracy, 0) / mine.length : 100
    return { counts, accuracy: Math.round(mean * 10) / 10 }
  }
  const w = side('w')
  const b = side('b')
  return { accuracy: { w: w.accuracy, b: b.accuracy }, counts: { w: w.counts, b: b.counts } }
}

const FIGURINE: Record<string, string> = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' }

export function toFigurine(san: string): string {
  // leading piece letter, or the piece right after "=" in a promotion
  return san.replace(/^[KQRBN]|(?<==)[QRBN]/g, (p) => FIGURINE[p])
}
