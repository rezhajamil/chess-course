import { Chess } from 'chess.js'
import { beforeEach, describe, expect, it } from 'vitest'
import { destsOf, isPromotion, playUci, uciOf } from './position'
import { loadProgress, saveProgress } from './progress'

describe('position helpers', () => {
  it('lists legal targets and nothing once the game is over', () => {
    const chess = new Chess()
    expect(destsOf(chess).get('e2')).toEqual(['e3', 'e4'])
    expect(destsOf(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')).size).toBe(0) // stalemate
  })

  it('spots promotions and plays them from UCI', () => {
    const chess = new Chess('8/4P3/8/8/8/8/k7/4K3 w - - 0 1')
    expect(isPromotion(chess, 'e7', 'e8')).toBe(true)
    expect(isPromotion(chess, 'e1', 'e2')).toBe(false)
    expect(uciOf(playUci(chess, 'e7e8q'))).toBe('e7e8q')
    expect(() => playUci(chess, 'e8e1')).toThrow() // not Black's piece
  })
})

describe('training progress', () => {
  beforeEach(() => localStorage.clear())

  it('starts empty and survives broken storage', () => {
    expect(loadProgress()).toEqual({ puzzles: {}, endgames: {}, lessons: {}, openings: {} })
    localStorage.setItem('chess.training', '{broken')
    expect(loadProgress().puzzles).toEqual({})
    localStorage.setItem('chess.training', JSON.stringify({ puzzles: [1], lessons: 'x' }))
    expect(loadProgress()).toEqual({ puzzles: {}, endgames: {}, lessons: {}, openings: {} })
  })

  it('round-trips', () => {
    const p = { puzzles: { a: 'solved' as const }, endgames: { b: true as const }, lessons: {}, openings: { c: { learned: true, best: 80 } } }
    saveProgress(p)
    expect(loadProgress()).toEqual(p)
  })
})
