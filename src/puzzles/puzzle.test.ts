import { Chess } from 'chess.js'
import { expect, test } from 'vitest'
import { playUci } from '../training/position'
import data from './data.json'
import { BANDS, THEMES, bandOf, isRight, pick, record, type Puzzle } from './puzzle'

const all = data as Puzzle[]

test('every puzzle replays legally, has an even move count of at least 2, and a known theme and difficulty', () => {
  const themes = new Set<string>(THEMES.map((t) => t.key))
  const bad: string[] = []
  for (const p of all) {
    const moves = p.moves.split(' ')
    let ok = moves.length >= 2 && moves.length % 2 === 0 && themes.has(p.theme)
    ok &&= p.rating >= BANDS[0].min && p.rating <= BANDS[2].max
    try {
      const chess = new Chess(p.fen)
      for (const uci of moves) playUci(chess, uci)
    } catch {
      ok = false
    }
    if (!ok) bad.push(p.id)
  }
  expect(bad).toEqual([])
  expect(all.length).toBeGreaterThan(1000)
  expect(new Set(all.map((p) => p.id)).size).toBe(all.length)
})

test('bandOf sorts ratings into Mudah, Sedang, Sulit', () => {
  expect([600, 1199, 1200, 1699, 1700, 2400].map(bandOf)).toEqual([0, 0, 1, 1, 2, 2])
})

test('isRight accepts the expected move and any other checkmate, nothing else', () => {
  const chess = new Chess('7k/Q7/6K1/8/8/8/8/8 w - - 0 1') // Qh7, Qg7 and Qa8 all mate
  const fen = chess.fen()
  expect(isRight(chess, 'a7h7', 'a7h7')).toBe(true)
  expect(isRight(chess, 'a7a8', 'a7h7')).toBe(true)  // another mate
  expect(isRight(chess, 'a7b7', 'a7h7')).toBe(false) // legal, not mate
  expect(isRight(chess, 'a7a9', 'a7h7')).toBe(false) // not a move at all
  expect(chess.fen()).toBe(fen)                      // the position passed in is not changed
})

test('record: clean is solved, otherwise failed, and solved is never downgraded', () => {
  expect(record({}, 'a', true)).toEqual({ a: 'solved' })
  expect(record({}, 'a', false)).toEqual({ a: 'failed' })
  expect(record({ a: 'failed' }, 'a', true)).toEqual({ a: 'solved' })
  expect(record({ a: 'solved', b: 'failed' }, 'a', false)).toEqual({ a: 'solved', b: 'failed' })
})

test('pick serves the lowest-rated puzzle of the group that is not done yet', () => {
  const p = (id: string, rating: number, theme: Puzzle['theme']): Puzzle => ({ id, fen: '', moves: '', rating, theme })
  const some = [p('hard', 1800, 'fork'), p('b', 900, 'fork'), p('a', 700, 'fork'), p('pin', 650, 'pin')]

  expect(pick(some, 'fork', 0, {})?.id).toBe('a')
  expect(pick(some, 'fork', 0, { a: 'failed' })?.id).toBe('b')   // any recorded puzzle is skipped
  expect(pick(some, 'fork', 0, { a: 'solved', b: 'solved' })).toBeNull()
  expect(pick(some, 'fork', 2, {})?.id).toBe('hard')
  expect(pick(some, 'all', 0, {})?.id).toBe('pin')
  expect(pick(some, 'skewer', 0, {})).toBeNull()
})
