import { expect, test } from 'vitest'
import { Chess } from 'chess.js'
import { playUci } from '../training/position'
import type { Color } from '../types'
import { holdDue, judge, judgeHold } from './drill'
import { DRILLS, type Drill } from './drills'

const drill = (goal: Drill['goal'], fen: string, holdMoves?: number): Drill => ({ ...DRILLS[0], goal, fen, holdMoves })

/** Plays `ucis` from the drill's position (the player first) and judges the result the way the screen does. */
function after(d: Drill, ...ucis: string[]) {
  const chess = new Chess(d.fen)
  const player = chess.turn()
  for (const uci of ucis) playUci(chess, uci)
  const lastMine = ucis[ucis.length - (chess.turn() === player ? 2 : 1)]
  return judge(d, chess, player, Math.ceil(ucis.length / 2), lastMine?.[4] ? lastMine.slice(2, 4) : null)
}

test('the drill list is well formed', () => {
  expect(new Set(DRILLS.map((d) => d.id)).size).toBe(DRILLS.length)
  expect([...new Set(DRILLS.map((d) => d.group))]).toEqual(['Mat dasar', 'Akhir pion', 'Akhir benteng', 'Menteri lawan pion', 'Gajah dan Kuda'])
  for (const d of DRILLS) {
    expect(d.title && d.intro && d.hint, d.id).toBeTruthy()
    expect(d.holdMoves === undefined || d.goal === 'draw', d.id).toBe(true)
  }
})

test('every position loads, is legal and still in play', () => {
  for (const d of DRILLS) {
    const chess = new Chess(d.fen)
    expect(chess.moves().length, d.id).toBeGreaterThan(0)
    expect(chess.isGameOver(), d.id).toBe(false)
    // chess.js accepts a position where the side that just moved is in check; no real game reaches one
    const other: Color = chess.turn() === 'w' ? 'b' : 'w'
    const king = chess.board().flat().find((p) => p?.type === 'k' && p.color === other)!
    expect(chess.isAttacked(king.square, chess.turn()), d.id).toBe(false)
  }
})

test('mate: checkmating the computer wins, a draw or being mated fails', () => {
  const ladder = DRILLS.find((d) => d.id === 'mat-dua-benteng')!
  expect(after(ladder, 'b4b6', 'g6f7', 'a5a7').outcome).toBe('playing')
  expect(after(ladder, 'b4b6', 'g6f7', 'a5a7', 'f7e8', 'b6b8')).toEqual({ outcome: 'success', reason: 'Skakmat dalam 3 langkah.' })

  // the Menteri takes away every square without giving check
  const stalemate = after(drill('mate', '7k/8/8/8/8/8/5Q2/K7 w - - 0 1'), 'f2f7')
  expect(stalemate.outcome).toBe('failed')
  expect(stalemate.reason).toBe('Remis karena tidak ada langkah yang bisa dijalankan. Sasaran latihan ini skakmat, jadi remis belum cukup. Coba lagi.')

  expect(after(drill('mate', '6k1/8/P7/8/8/8/r5PP/7K w - - 0 1'), 'a6a7', 'a2a1')).toEqual({ outcome: 'failed', reason: 'Raja Anda terkena skakmat. Coba lagi.' })
})

test('mate: threefold repetition and the fifty-move rule are reported as failures with their reason', () => {
  const rook = DRILLS.find((d) => d.id === 'mat-benteng')!
  const shuffle = ['a1a2', 'd5d6', 'a2a1', 'd6d5']
  expect(after(rook, ...shuffle).outcome).toBe('playing')
  const repeated = after(rook, ...shuffle, ...shuffle)
  expect(repeated.outcome).toBe('failed')
  expect(repeated.reason).toMatch(/^Remis karena posisi berulang tiga kali\./)

  const fifty = after(drill('mate', '8/8/8/3k4/8/8/8/R3K3 w - - 99 80'), 'a1a2')
  expect(fifty.outcome).toBe('failed')
  expect(fifty.reason).toMatch(/^Remis karena 50 langkah berturut-turut/)
})

test('promote: the new piece must survive the computer\'s reply', () => {
  const run = drill('promote', '8/1P6/8/8/8/5k2/8/7K w - - 0 1')
  expect(after(run, 'b7b8q').outcome).toBe('playing') // the computer has not replied yet
  expect(after(run, 'b7b8q', 'f3f2').outcome).toBe('success')

  // the promotion itself is checkmate
  expect(after(drill('promote', '7k/4P3/6K1/8/8/8/8/8 w - - 0 1'), 'e7e8q').outcome).toBe('success')

  // the new Menteri is taken at once and nothing is left to win with
  const taken = drill('promote', 'r7/1PK5/8/8/8/k7/8/8 w - - 0 1')
  expect(after(taken, 'b7b8q', 'a8b8').outcome).toBe('playing') // the player may still take back
  expect(after(taken, 'b7b8q', 'a8b8', 'c7b8').outcome).toBe('failed') // bare kings: a draw
})

test('promote: giving up the last piece for the pawn still counts as a win for the player', () => {
  const lucena = drill('promote', 'r7/1PK5/8/8/8/k7/8/7R w - - 0 1')
  expect(after(lucena, 'b7b8q', 'a8b8').outcome).toBe('playing')
  expect(after(lucena, 'b7b8q', 'a8b8', 'c7b8').outcome).toBe('success')
})

test('promote: losing the last pawn fails once the player has had the chance to take back', () => {
  const lost = drill('promote', '8/8/8/7p/8/2k5/1P6/7K w - - 0 1')
  expect(after(lost, 'h1g1', 'c3b2').outcome).toBe('playing')
  expect(after(lost, 'h1g1', 'c3b2', 'g1h1')).toEqual({ outcome: 'failed', reason: 'Pion Anda habis sebelum ada yang selamat menjadi Menteri. Coba lagi.' })

})

test('draw: a draw by rule succeeds, being mated fails, anything else is still in play', () => {
  const corner = DRILLS.find((d) => d.id === 'pion-tepi-lawan-menteri')!
  expect(after(corner, 'b1a1').outcome).toBe('playing')
  const stalemate = after(corner, 'b1a1', 'b3c2')
  expect(stalemate).toEqual({ outcome: 'success', reason: 'Remis karena tidak ada langkah yang bisa dijalankan. Anda berhasil menahan remis.' })

  expect(after(drill('draw', '7k/8/5K2/8/8/8/8/6Q1 b - - 0 1'), 'h8h7', 'g1g7').outcome).toBe('failed')
})

test('hold: the engine judges once the player has made all the moves', () => {
  const hold = drill('draw', DRILLS[0].fen, 8)
  expect(holdDue(hold, 7)).toBe(false)
  expect(holdDue(hold, 8)).toBe(true)
  expect(holdDue(drill('draw', DRILLS[0].fen), 99)).toBe(false) // no holdMoves: only a draw by rule counts
  expect(holdDue(drill('mate', DRILLS[0].fen), 99)).toBe(false)

  // scores are from White's point of view
  expect(judgeHold(hold, 'b', { cp: 150, mate: null }).outcome).toBe('success')
  expect(judgeHold(hold, 'b', { cp: 151, mate: null }).outcome).toBe('failed')
  expect(judgeHold(hold, 'w', { cp: -150, mate: null }).outcome).toBe('success')
  expect(judgeHold(hold, 'w', { cp: -151, mate: null }).outcome).toBe('failed')
  expect(judgeHold(hold, 'w', { cp: 400, mate: null }).outcome).toBe('success')
  expect(judgeHold(hold, 'b', { cp: null, mate: 5 }).outcome).toBe('failed')
  expect(judgeHold(hold, 'b', { cp: null, mate: -5 }).outcome).toBe('success')
  expect(judgeHold(hold, 'w', { cp: null, mate: -5 }).outcome).toBe('failed')
  expect(judgeHold(hold, 'b', { cp: 151, mate: null }).reason).toContain('8 langkah')
})
