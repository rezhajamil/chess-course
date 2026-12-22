import type { Color, Level } from '../types'

/** Parses a finished-depth "info … score … pv …" line; null for anything else. */
export function parseInfo(line: string): { depth: number; cp: number | null; mate: number | null; pv: string[] } | null {
  const t = line.trim().split(/\s+/)
  const s = t.indexOf('score')
  const p = t.indexOf('pv')
  if (t[0] !== 'info' || t[1] === 'string' || s < 0 || p < 0) return null
  if (t[s + 3] === 'upperbound' || t[s + 3] === 'lowerbound') return null
  const kind = t[s + 1]
  const value = Number(t[s + 2])
  const pv = t.slice(p + 1)
  if ((kind !== 'cp' && kind !== 'mate') || !Number.isFinite(value) || pv.length === 0) return null
  return {
    depth: Number(t[t.indexOf('depth') + 1]) || 0,
    cp: kind === 'cp' ? value : null,
    mate: kind === 'mate' ? value : null,
    pv,
  }
}

export function parseBestMove(line: string): string | null {
  const move = /^bestmove (\S+)/.exec(line.trim())?.[1]
  return move && move !== '(none)' ? move : null
}

export function sideToMove(fen: string): Color {
  return fen.split(' ')[1] === 'b' ? 'b' : 'w'
}

export const LEVELS: Record<Level, { skill: number; movetime: number }> = {
  1: { skill: 0, movetime: 50 },
  2: { skill: 3, movetime: 100 },
  3: { skill: 6, movetime: 150 },
  4: { skill: 9, movetime: 250 },
  5: { skill: 12, movetime: 400 },
  6: { skill: 15, movetime: 600 },
  7: { skill: 18, movetime: 800 },
  8: { skill: 20, movetime: 1000 },
}
