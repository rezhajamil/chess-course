import { Chess } from 'chess.js'
import { expect, test } from 'vitest'
import { OPENINGS } from './openings'
import { expectedUci, playerMoves, positionAt, record, score, turnAt } from './trainer'

const byId = (id: string) => OPENINGS.find((o) => o.id === id)!

test('there are 12 to 14 openings with unique ids, for both colours', () => {
  expect(OPENINGS.length).toBeGreaterThanOrEqual(12)
  expect(OPENINGS.length).toBeLessThanOrEqual(14)
  expect(new Set(OPENINGS.map((o) => o.id)).size).toBe(OPENINGS.length)
  expect(OPENINGS.filter((o) => o.side === 'w')).toHaveLength(6)
  expect(OPENINGS.filter((o) => o.side === 'b')).toHaveLength(8)
})

test.each(OPENINGS.map((o) => [o.id, o] as const))('%s: legal plain SAN, 16 to 24 plies, an idea of at most 25 words per ply', (_, o) => {
  expect(o.line.length).toBeGreaterThanOrEqual(16)
  expect(o.line.length).toBeLessThanOrEqual(24)
  const chess = new Chess()
  for (const { san, idea } of o.line) {
    expect(chess.move(san).san).toBe(san) // throws when illegal; also rejects sloppy spellings
    const words = idea.trim().split(/\s+/)
    expect(words[0]).not.toBe('')
    expect(words.length, idea).toBeLessThanOrEqual(25)
  }
  expect(o.name).not.toBe('')
  expect(o.summary).not.toBe('')
  expect(o.plans.length).toBeGreaterThanOrEqual(2)
  expect(o.plans.length).toBeLessThanOrEqual(3)
})

test('position, expected move and turn follow the line', () => {
  const italia = byId('italia') // the player is White
  expect(positionAt(italia, 0).fen()).toBe(new Chess().fen())
  expect(expectedUci(italia, 0)).toBe('e2e4')
  expect(expectedUci(italia, 2)).toBe('g1f3')
  expect(expectedUci(italia, 10)).toBe('e1g1') // rokade is the King's two-square move
  expect(expectedUci(italia, italia.line.length)).toBeNull()
  expect(turnAt(italia, 0)).toBe('player')
  expect(turnAt(italia, 1)).toBe('opponent')
  expect(turnAt(italia, italia.line.length)).toBe('done')
  expect(playerMoves(italia)).toBe(10)

  const london = byId('london') // 19 plies: White also makes the last move
  expect(playerMoves(london)).toBe(10)

  const prancis = byId('prancis') // the player is Black, so the line starts with the opponent
  expect(turnAt(prancis, 0)).toBe('opponent')
  expect(turnAt(prancis, 1)).toBe('player')
  expect(expectedUci(prancis, 1)).toBe('e7e6')
  expect(positionAt(prancis, 1).turn()).toBe('b')
})

test('score is a rounded percent', () => {
  expect(score(10, 10)).toBe(100)
  expect(score(0, 10)).toBe(0)
  expect(score(2, 3)).toBe(67)
  expect(score(11, 13)).toBe(85)
  expect(score(0, 0)).toBe(0)
})

test('record keeps the best score and never forgets "learned"', () => {
  let p = record({}, 'italia', { learned: true })
  expect(p).toEqual({ italia: { learned: true, best: 0 } })
  p = record(p, 'italia', { score: 80 })
  expect(p.italia).toEqual({ learned: true, best: 80 })
  p = record(p, 'italia', { score: 60 })
  expect(p.italia).toEqual({ learned: true, best: 80 })
  p = record(p, 'italia', { score: 90 })
  expect(p.italia.best).toBe(90)
  p = record(p, 'prancis', { score: 50 })
  expect(p.prancis).toEqual({ learned: false, best: 50 })
  expect(p.italia.best).toBe(90) // other openings untouched
})
