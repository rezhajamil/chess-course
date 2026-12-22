import { Chess } from 'chess.js'
import { playUci } from '../training/position'
import type { TrainingProgress } from '../training/progress'

type Progress = TrainingProgress['puzzles']

export const THEMES = [
  { key: 'mateIn1', label: 'Mat dalam 1 langkah', text: 'Satu langkah saja dan Raja lawan langsung skakmat.' },
  { key: 'mateIn2', label: 'Mat dalam 2 langkah', text: 'Anda bisa memaksa skakmat dalam dua langkah.' },
  { key: 'mateIn3', label: 'Mat dalam 3 langkah', text: 'Anda bisa memaksa skakmat dalam tiga langkah.' },
  { key: 'backRankMate', label: 'Mat baris belakang', text: 'Raja lawan terkurung di baris paling belakang oleh pionnya sendiri, lalu diskakmat di sana.' },
  { key: 'smotheredMate', label: 'Mat tercekik', text: 'Raja lawan terkepung rapat oleh bidaknya sendiri, lalu Kuda memberi skakmat.' },
  { key: 'fork', label: 'Garpu', text: 'Satu bidak menyerang dua bidak lawan sekaligus, sehingga salah satunya pasti termakan.' },
  { key: 'pin', label: 'Ikatan', text: 'Sebuah bidak lawan tidak bisa pindah karena di belakangnya ada bidak yang lebih berharga.' },
  { key: 'skewer', label: 'Tusukan', text: 'Bidak berharga lawan diserang dan terpaksa menyingkir, lalu bidak di belakangnya termakan.' },
  { key: 'discoveredAttack', label: 'Serangan terbuka', text: 'Satu bidak Anda bergeser dan membuka jalur serangan bidak Anda yang ada di belakangnya.' },
  { key: 'doubleCheck', label: 'Skak ganda', text: 'Dua bidak Anda menyerang Raja lawan sekaligus, sehingga Raja itu terpaksa pindah.' },
  { key: 'deflection', label: 'Pengalihan', text: 'Bidak lawan yang sedang menjaga sesuatu dipaksa meninggalkan tugasnya.' },
  { key: 'attraction', label: 'Umpan', text: 'Bidak lawan dipancing ke petak yang merugikannya.' },
  { key: 'hangingPiece', label: 'Bidak tak terjaga', text: 'Ada bidak lawan yang tidak dijaga dan bisa langsung dimakan.' },
  { key: 'trappedPiece', label: 'Bidak terjebak', text: 'Ada bidak lawan yang tidak punya petak aman untuk lari, sehingga bisa dimenangkan.' },
  { key: 'promotion', label: 'Promosi pion', text: 'Sebuah pion sampai ke baris terakhir dan berubah menjadi bidak yang lebih kuat.' },
  { key: 'sacrifice', label: 'Pengorbanan', text: 'Anda sengaja merelakan bidak untuk mendapat keuntungan yang lebih besar sesudahnya.' },
] as const

export type ThemeKey = (typeof THEMES)[number]['key']

/** Lichess puzzle: `moves` is space-separated UCI; moves[0] is the opponent's setup move, then the player and the opponent alternate. */
export interface Puzzle {
  id: string
  fen: string
  moves: string
  rating: number
  theme: ThemeKey
}

export const BANDS = [
  { label: 'Mudah', min: 600, max: 1199 },
  { label: 'Sedang', min: 1200, max: 1699 },
  { label: 'Sulit', min: 1700, max: 2400 },
]

/** Index into BANDS. Ratings outside the table fall into the nearest band. */
export const bandOf = (rating: number): number => (rating <= BANDS[0].max ? 0 : rating <= BANDS[1].max ? 1 : 2)

/** The lowest-rated puzzle of that theme and difficulty whose id is not a key of `done`, or null when none is left. */
export function pick(all: Puzzle[], theme: ThemeKey | 'all', band: number, done: Record<string, unknown>): Puzzle | null {
  let best: Puzzle | null = null
  for (const p of all) {
    if (Object.hasOwn(done, p.id) || bandOf(p.rating) !== band || (theme !== 'all' && p.theme !== theme)) continue
    if (!best || p.rating < best.rating) best = p
  }
  return best
}

/** The expected move, or any move that checkmates (Lichess accepts every mate). `chess` is left untouched. */
export function isRight(chess: Chess, uci: string, expectedUci: string): boolean {
  if (uci === expectedUci) return true
  const after = new Chess(chess.fen())
  try {
    playUci(after, uci)
  } catch {
    return false
  }
  return after.isCheckmate()
}

/** `clean` = solved without a wrong try and without looking at the answer. A 'solved' is never downgraded. */
export function record(progress: Progress, id: string, clean: boolean): Progress {
  if (progress[id] === 'solved') return progress
  return { ...progress, [id]: clean ? 'solved' : 'failed' }
}
