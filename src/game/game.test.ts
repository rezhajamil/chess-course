import { describe, expect, it } from 'vitest'
import type { GameRecord } from '../types'
import {
  applyMove, chessAt, fenOf, inCheck, lastMoveSquares, legalDests, needsPromotion,
  newGame, resign, sanList, turnOf, undoPlayerMove,
} from './game'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const play = (g: GameRecord, moves: string) => moves.split(' ').reduce(applyMove, g)
const FOOLS = 'f2f3 e7e5 g2g4 d8h4'
// White pawn walks e4xd5xc6xb7 and stands on b7 ready to capture into a8/c8.
const TO_PROMO = 'e2e4 d7d5 e4d5 c7c6 d5c6 a7a6 c6b7 a6a5'
const STALEMATE =
  'e2e3 a7a5 d1h5 a8a6 h5a5 h7h5 h2h4 a6h6 a5c7 f7f6 c7d7 e8f7 d7b7 d8d3 b7b8 d3h7 b8c8 f7g6 c8e6'

describe('newGame', () => {
  it('starts empty and in progress', () => {
    const g = newGame('b', 3)
    expect(g).toMatchObject({ playerColor: 'b', level: 3, moves: [], result: null, endReason: null })
    expect(g.id).toBeTruthy()
    expect(g.id).not.toBe(newGame('b', 3).id)
    expect(g.startedAt).toBeGreaterThan(0)
  })
})

describe('position helpers', () => {
  it('start position', () => {
    expect(fenOf([])).toBe(START)
    expect(turnOf([])).toBe('w')
    expect(turnOf(['e2e4'])).toBe('b')
    expect(inCheck([])).toBe(false)
    expect(lastMoveSquares([])).toBeNull()
  })

  it('20 legal moves from 10 pieces at the start', () => {
    const dests = legalDests([])
    expect([...dests.keys()].sort()).toEqual(
      ['a2', 'b1', 'b2', 'c2', 'd2', 'e2', 'f2', 'g1', 'g2', 'h2'],
    )
    expect([...dests.values()].flat()).toHaveLength(20)
    expect(dests.get('e2')?.sort()).toEqual(['e3', 'e4'])
  })

  it('chessAt throws on a bad move list', () => {
    expect(() => chessAt(['e2e4', 'e2e5'])).toThrow('illegal move: e2e5')
  })

  it('sanList, lastMoveSquares, inCheck', () => {
    expect(sanList(['e2e4', 'e7e5', 'g1f3'])).toEqual(['e4', 'e5', 'Nf3'])
    expect(lastMoveSquares(['e2e4', 'e7e5'])).toEqual(['e7', 'e5'])
    expect(inCheck(FOOLS.split(' '))).toBe(true)
  })
})

describe('applyMove', () => {
  it('returns a new record and leaves the old one alone', () => {
    const g = newGame('w', 1)
    const g2 = applyMove(g, 'e2e4')
    expect(g2.moves).toEqual(['e2e4'])
    expect(g2.result).toBeNull()
    expect(g.moves).toEqual([])
  })

  it('rejects an illegal move', () => {
    expect(() => applyMove(newGame('w', 1), 'e2e5')).toThrow('illegal move: e2e5')
  })

  it("fool's mate: black wins by checkmate, no moves left", () => {
    const g = play(newGame('w', 1), FOOLS)
    expect(g.result).toBe('black')
    expect(g.endReason).toBe('checkmate')
    expect(legalDests(g.moves).size).toBe(0)
  })

  it('throws once the game is over', () => {
    const g = play(newGame('w', 1), FOOLS)
    expect(() => applyMove(g, 'a2a3')).toThrow()
    expect(() => applyMove(resign(newGame('w', 1)), 'e2e4')).toThrow()
  })

  it('stalemate is a draw', () => {
    const g = play(newGame('w', 1), STALEMATE)
    expect(g.result).toBe('draw')
    expect(g.endReason).toBe('stalemate')
    expect(legalDests(g.moves).size).toBe(0)
  })

  it('threefold repetition is a draw with no moves offered', () => {
    const g = play(newGame('w', 1), 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8')
    expect(g.result).toBe('draw')
    expect(g.endReason).toBe('repetition')
    expect(legalDests(g.moves).size).toBe(0)
  })
})

describe('promotion', () => {
  const moves = TO_PROMO.split(' ')

  it('detects a pawn reaching the last rank', () => {
    expect(needsPromotion(moves, 'b7', 'a8')).toBe(true)
    expect(needsPromotion(moves, 'b7', 'c8')).toBe(true)
    expect(needsPromotion([], 'e2', 'e4')).toBe(false)
    expect(needsPromotion(moves, 'a1', 'a8')).toBe(false) // rook, and not legal anyway
  })

  it('applies a promotion move', () => {
    const g = play(newGame('w', 1), TO_PROMO + ' b7a8q')
    expect(g.moves.at(-1)).toBe('b7a8q')
    expect(sanList(g.moves).at(-1)).toBe('bxa8=Q')
    expect(fenOf(g.moves).startsWith('Qnbqkbnr/')).toBe(true)
  })

  it('rejects a promotion move without a piece letter', () => {
    expect(() => applyMove(play(newGame('w', 1), TO_PROMO), 'b7a8')).toThrow('illegal move: b7a8')
  })
})

describe('undoPlayerMove', () => {
  const at = (playerColor: 'w' | 'b', moves: string) => play(newGame(playerColor, 1), moves)

  it('white takes back their move and the reply', () => {
    expect(undoPlayerMove(at('w', 'e2e4 e7e5')).moves).toEqual([])
  })

  it('black who has not moved yet: unchanged', () => {
    const g = at('b', 'e2e4')
    expect(undoPlayerMove(g)).toBe(g)
  })

  it('black takes back their move and the reply', () => {
    expect(undoPlayerMove(at('b', 'e2e4 e7e5 g1f3')).moves).toEqual(['e2e4'])
  })

  it('white with nothing played: unchanged', () => {
    const g = newGame('w', 1)
    expect(undoPlayerMove(g)).toBe(g)
  })

  it('finished game: unchanged', () => {
    const g = at('w', FOOLS)
    expect(undoPlayerMove(g)).toBe(g)
  })
})

describe('resign', () => {
  it('the opponent wins', () => {
    expect(resign(newGame('w', 1))).toMatchObject({ result: 'black', endReason: 'resign' })
    expect(resign(newGame('b', 1))).toMatchObject({ result: 'white', endReason: 'resign' })
  })
})
