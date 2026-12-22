import { describe, expect, it } from 'vitest'
import type { Color, Grade, ReviewedMove } from '../types'
import { accuracyFor, gradeFor, lossFor, noteFor, summarize, toFigurine, whiteWinPct } from './classify'

describe('whiteWinPct', () => {
  it('maps centipawns and mate to White win%', () => {
    expect(whiteWinPct({ cp: 0, mate: null })).toBe(50)
    expect(Math.abs(whiteWinPct({ cp: 100, mate: null }) - 59.1)).toBeLessThan(0.1)
    expect(whiteWinPct({ cp: null, mate: 3 })).toBe(100)
    expect(whiteWinPct({ cp: null, mate: -1 })).toBe(0)
  })
})

describe('lossFor', () => {
  it("is the mover's win% drop, never negative", () => {
    expect(lossFor('b', 40, 70)).toBe(30)
    expect(lossFor('w', 40, 70)).toBe(0)
  })
})

describe('gradeFor', () => {
  it('uses the 2 / 10 / 20 / 30 thresholds', () => {
    const cases: [number, boolean, Grade][] = [
      [0, true, 'best'], [1.9, false, 'best'],
      [2, false, 'good'], [9.9, false, 'good'],
      [10, false, 'inaccuracy'], [19.9, false, 'inaccuracy'],
      [20, false, 'mistake'], [29.9, false, 'mistake'],
      [30, false, 'blunder'],
      [25, true, 'best'],
    ]
    for (const [loss, isBest, grade] of cases) expect(gradeFor(loss, isBest), `${loss}/${isBest}`).toBe(grade)
  })
})

describe('accuracyFor', () => {
  it('follows the formula, clamped to 0..100', () => {
    // The plan says accuracyFor(0) = 100 "clamped"; the stated formula gives 103.1668 - 3.1669 = 99.9999.
    expect(accuracyFor(0)).toBeCloseTo(99.9999, 6)
    expect(accuracyFor(100)).toBe(0)
    expect(Math.abs(accuracyFor(10) - 63.6)).toBeLessThan(0.2)
    expect(accuracyFor(-50)).toBe(100)
  })
})

describe('noteFor', () => {
  it('writes one Indonesian sentence per grade', () => {
    expect(noteFor('best', '♘f3')).toBe('Ini langkah terbaik di posisi ini.')
    expect(noteFor('good', '♘f3')).toBe('Langkah yang bagus.')
    expect(noteFor('inaccuracy', '♘f3')).toBe('Kurang tepat. Lebih baik ♘f3.')
    expect(noteFor('mistake', '♘f3')).toBe('Langkah ini keliru. Lebih baik ♘f3.')
    expect(noteFor('blunder', '♘f3')).toBe('Langkah ini merugikan besar. Lebih baik ♘f3.')
  })

  it('leaves out the suggestion when there is no best move', () => {
    expect(noteFor('inaccuracy', null)).toBe('Kurang tepat.')
    expect(noteFor('mistake', null)).toBe('Langkah ini keliru.')
    expect(noteFor('blunder', null)).toBe('Langkah ini merugikan besar.')
  })
})

describe('summarize', () => {
  const mv = (color: Color, grade: Grade, accuracy: number) => ({ color, grade, accuracy }) as ReviewedMove

  it('counts grades and averages accuracy per color', () => {
    const s = summarize([mv('w', 'best', 100), mv('b', 'blunder', 20), mv('w', 'good', 80.25), mv('b', 'blunder', 30.5), mv('w', 'best', 90)])
    expect(s.accuracy).toEqual({ w: 90.1, b: 25.3 }) // 270.25/3 = 90.083, 50.5/2 = 25.25
    expect(s.counts.w).toEqual({ best: 2, good: 1, inaccuracy: 0, mistake: 0, blunder: 0 })
    expect(s.counts.b).toEqual({ best: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 2 })
  })

  it('gives 100 to a color with no moves', () => {
    expect(summarize([mv('w', 'good', 70)]).accuracy).toEqual({ w: 70, b: 100 })
    expect(summarize([]).accuracy).toEqual({ w: 100, b: 100 })
  })
})

describe('toFigurine', () => {
  it('swaps piece letters for figurines', () => {
    expect(toFigurine('Nf3')).toBe('♘f3')
    expect(toFigurine('exd8=Q+')).toBe('exd8=♕+')
    expect(toFigurine('O-O')).toBe('O-O')
    expect(toFigurine('e4')).toBe('e4')
    expect(toFigurine('Kxe2')).toBe('♔xe2')
    expect(toFigurine('Rad1')).toBe('♖ad1')
    expect(toFigurine('Bb5+')).toBe('♗b5+')
  })
})
