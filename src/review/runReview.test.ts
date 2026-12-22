import { Chess } from 'chess.js'
import { describe, expect, it, vi } from 'vitest'
import type { AnalysisResult, GameRecord } from '../types'
import { REVIEW_DEPTH, runReview } from './runReview'

function game(moves: string[], over: Partial<GameRecord> = {}): GameRecord {
  return { id: 't', startedAt: 0, playerColor: 'w', level: 1, moves, result: null, endReason: null, ...over }
}

/** FEN after each prefix of `moves` (N+1 entries). */
function fens(moves: string[]): string[] {
  const c = new Chess()
  return [c.fen(), ...moves.map((m) => (c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }), c.fen()))]
}

const level: AnalysisResult = { cp: 0, mate: null, bestMove: 'e2e4', pv: ['e2e4'] }

function fakeEngine(script: Record<string, AnalysisResult> = {}, fallback: AnalysisResult = level) {
  return { analyse: vi.fn(async (fen: string, _depth: number) => script[fen] ?? fallback) }
}

describe('runReview', () => {
  it('grades a best move and a blunder in a 2-move game', async () => {
    const moves = ['e2e4', 'f7f6']
    const [f0, f1, f2] = fens(moves)
    const engine = fakeEngine({
      [f0]: { cp: 0, mate: null, bestMove: 'e2e4', pv: ['e2e4', 'e7e5', 'g1f3'] },
      [f1]: { cp: 0, mate: null, bestMove: 'e7e5', pv: ['e7e5', 'g1f3', 'b8c6'] },
      [f2]: { cp: 471, mate: null, bestMove: 'd2d4', pv: ['d2d4', 'e7e5'] }, // cp 471 ≈ 85% for White
    })

    const review = await runReview(engine, game(moves))
    const [white, black] = review.moves

    expect(engine.analyse).toHaveBeenCalledTimes(3)
    expect(engine.analyse).toHaveBeenCalledWith(f0, REVIEW_DEPTH)

    expect(white).toMatchObject({
      ply: 0, color: 'w', uci: 'e2e4', san: 'e4', fenBefore: f0, fenAfter: f1,
      whiteWinPctBefore: 50, whiteWinPctAfter: 50, loss: 0, grade: 'best',
      bestUci: 'e2e4', bestSan: 'e4', bestLine: ['e4', 'e5', 'Nf3'], playedLine: ['e5', 'Nf3', 'Nc6'],
      note: 'Ini langkah terbaik di posisi ini.',
    })

    expect(black).toMatchObject({
      ply: 1, color: 'b', uci: 'f7f6', san: 'f6', grade: 'blunder',
      bestUci: 'e7e5', bestSan: 'e5', playedLine: ['d4', 'e5'],
    })
    expect(black.whiteWinPctBefore).toBe(50)
    expect(black.whiteWinPctAfter).toBeCloseTo(85, 1)
    expect(black.loss).toBeCloseTo(35, 1)
    expect(black.note).toBe('Langkah ini merugikan besar. Lebih baik e5.')

    expect(review.counts.w.best).toBe(1)
    expect(review.counts.b.blunder).toBe(1)
    expect(review.accuracy.w).toBeCloseTo(100, 1)
    expect(review.accuracy.b).toBeLessThan(25)
  })

  it('uses a figurine for the suggested piece move', async () => {
    const moves = ['e2e4', 'e7e5', 'a2a3']
    const f = fens(moves)
    const engine = fakeEngine({
      [f[2]]: { cp: 30, mate: null, bestMove: 'g1f3', pv: ['g1f3'] },
      [f[3]]: { cp: -80, mate: null, bestMove: 'g8f6', pv: ['g8f6'] },
    })
    const last = (await runReview(engine, game(moves))).moves[2]
    expect(last.grade).toBe('inaccuracy')
    expect(last.note).toBe('Kurang tepat. Lebih baik ♘f3.')
  })

  it("does not analyse the checkmate position of fool's mate", async () => {
    const moves = ['f2f3', 'e7e5', 'g2g4', 'd8h4']
    const engine = fakeEngine()
    const review = await runReview(engine, game(moves, { result: 'black', endReason: 'checkmate' }))

    expect(engine.analyse).toHaveBeenCalledTimes(4)
    expect(review.moves[3].whiteWinPctAfter).toBe(0)
    expect(review.moves[3].playedLine).toEqual([])
    expect(review.moves[3].san).toBe('Qh4#')
  })

  it('counts a drawn final position as 50% without the engine', async () => {
    const moves = 'e2e3 a7a5 d1h5 a8a6 h5a5 h7h5 h2h4 a6h6 a5c7 f7f6 c7d7 e8f7 d7b7 d8d3 b7b8 d3h7 b8c8 f7g6 c8e6'.split(' ')
    const engine = fakeEngine()
    const review = await runReview(engine, game(moves, { result: 'draw', endReason: 'stalemate' }))

    expect(engine.analyse).toHaveBeenCalledTimes(moves.length)
    expect(review.moves.at(-1)!.whiteWinPctAfter).toBe(50)
  })

  it('analyses the last position of a resigned game and reports progress', async () => {
    const moves = ['e2e4', 'e7e5', 'g1f3']
    const engine = fakeEngine()
    const onProgress = vi.fn()
    await runReview(engine, game(moves, { result: 'black', endReason: 'resign' }), onProgress)

    expect(engine.analyse).toHaveBeenCalledTimes(4)
    expect(onProgress.mock.calls).toEqual([[1, 4], [2, 4], [3, 4], [4, 4]])
  })

  it('cuts a line at the first illegal move instead of throwing', async () => {
    const moves = ['e2e4']
    const [f0, f1] = fens(moves)
    const engine = fakeEngine({
      [f0]: { cp: 20, mate: null, bestMove: 'e2e4', pv: ['e2e4', 'e7e5', 'e4e5', 'g8f6'] },
      [f1]: { cp: 20, mate: null, bestMove: 'zz', pv: ['zz', 'e7e5'] },
    })
    const [m] = (await runReview(engine, game(moves))).moves
    expect(m.bestLine).toEqual(['e4', 'e5'])
    expect(m.playedLine).toEqual([])
  })

  it('keeps lines to 6 plies', async () => {
    const moves = ['e2e4']
    const [f0] = fens(moves)
    const pv = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5', 'a7a6', 'b5a4', 'g8f6']
    const engine = fakeEngine({ [f0]: { cp: 20, mate: null, bestMove: 'e2e4', pv } })
    const [m] = (await runReview(engine, game(moves))).moves
    expect(m.bestLine).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6'])
  })

  it('returns an empty review for a game with no moves', async () => {
    const review = await runReview(fakeEngine(), game([]))
    expect(review.moves).toEqual([])
    expect(review.accuracy).toEqual({ w: 100, b: 100 })
  })
})
