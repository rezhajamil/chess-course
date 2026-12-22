import { afterEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Chess } from 'chess.js'
import { uciOf } from '../training/position'
import type { TrainingProgress } from '../training/progress'
import type { AnalysisResult, Engine } from '../types'
import type { BoardProps } from '../ui/Board'
import { DRILLS } from './drills'

// chessground needs a real layout, so the board is replaced by a stand-in that hands its props to the test
const board = vi.hoisted(() => ({ props: null as BoardProps | null }))
vi.mock('../ui/Board', () => ({
  Board: (p: BoardProps) => {
    board.props = p
    return null
  },
}))

import { EndgamesScreen } from './EndgamesScreen'

afterEach(cleanup)

const ladder = DRILLS[0] // two rooks, mate in 3 whatever the lone king does
const firstLegal = (fen: string) => uciOf(new Chess(fen).moves({ verbose: true })[0])

/** A computer that plays the first legal move and judges every position as level. */
const fakeEngine = (over: Partial<Engine> = {}): Engine => ({
  bestMove: vi.fn(async (fen: string) => firstLegal(fen)),
  analyse: vi.fn(async (): Promise<AnalysisResult> => ({ cp: 0, mate: null, bestMove: '', pv: [] })),
  dispose() {},
  ...over,
})

function open(id: string, engine: Engine, progress: TrainingProgress['endgames'] = {}) {
  const onProgress = vi.fn()
  render(<EndgamesScreen engine={engine} progress={progress} onProgress={onProgress} onBack={() => {}} />)
  fireEvent.click(screen.getByTestId(`drill-${id}`))
  return onProgress
}

const main = () => screen.getByTestId('screen-endgames')
const status = () => screen.getByTestId('drill-status')
const move = (uci: string) => act(() => board.props!.onMove!(uci.slice(0, 2), uci.slice(2, 4)))
const myTurn = () => waitFor(() => expect(board.props!.dests).toBeDefined())

test('the list groups the drills and marks the finished ones', () => {
  render(<EndgamesScreen engine={fakeEngine()} progress={{ [ladder.id]: true }} onProgress={() => {}} onBack={() => {}} />)
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([...new Set(DRILLS.map((d) => d.group))])
  expect(screen.getByTestId(`drill-${ladder.id}`).textContent).toBe(`${ladder.title}Sasaran: Skakmat✓ Selesai`)
  expect(screen.getByTestId(`drill-${DRILLS[1].id}`).textContent).not.toContain('✓')
})

test('mating the computer in the ladder drill records it and offers the next drill', async () => {
  const engine = fakeEngine()
  const onProgress = open(ladder.id, engine)

  expect(main().dataset.drillId).toBe(ladder.id)
  expect(main().dataset.fen).toBe(ladder.fen)
  expect(screen.getByTestId('drill-intro').textContent).toBe(ladder.intro)
  expect(status().dataset.outcome).toBe('playing')
  expect(board.props!.orientation).toBe('w')

  move('b4b6')
  expect(board.props!.dests).toBeUndefined() // the computer's turn
  await myTurn()
  expect(engine.bestMove).toHaveBeenCalledExactlyOnceWith('8/8/1R4k1/R7/8/8/8/6K1 b - - 1 1', 8) // full strength
  move('a5a7')
  await myTurn()
  expect(onProgress).not.toHaveBeenCalled()
  move('b6b8')

  expect(status().dataset.outcome).toBe('success')
  expect(status().textContent).toBe('Berhasil! Skakmat dalam 3 langkah.')
  expect(board.props!.dests).toBeUndefined()
  expect(engine.bestMove).toHaveBeenCalledTimes(2)
  expect(onProgress).toHaveBeenCalledExactlyOnceWith({ [ladder.id]: true })

  fireEvent.click(screen.getByTestId('btn-next-drill'))
  expect(main().dataset.drillId).toBe(DRILLS[1].id)
  expect(main().dataset.fen).toBe(DRILLS[1].fen)
})

test('a reply that arrives after "Ulangi" is dropped', async () => {
  let reply!: (uci: string) => void
  const engine = fakeEngine({ bestMove: vi.fn(() => new Promise<string>((resolve) => { reply = resolve })) })
  open(ladder.id, engine)

  move('b4b6')
  expect(screen.getByTestId('thinking')).toBeTruthy()
  fireEvent.click(screen.getByTestId('btn-restart'))
  expect(main().dataset.fen).toBe(ladder.fen)
  await act(async () => reply('g6f7'))

  expect(main().dataset.fen).toBe(ladder.fen)
  expect(board.props!.dests).toBeDefined() // still the player's first move
  expect(engine.bestMove).toHaveBeenCalledOnce()
})

test('the hint stays hidden until asked for', () => {
  open(ladder.id, fakeEngine())
  expect(screen.queryByTestId('drill-hint')).toBeNull()
  fireEvent.click(screen.getByTestId('btn-hint'))
  expect(screen.getByTestId('drill-hint').textContent).toBe(ladder.hint)
})

test('a drawn game in a mate drill is a failed attempt that says why', async () => {
  const rook = DRILLS.find((d) => d.id === 'mat-benteng')!
  const replies = ['d5d6', 'd6d5', 'd5d6', 'd6d5']
  open(rook.id, fakeEngine({ bestMove: vi.fn(async () => replies.shift()!) }))

  for (const uci of ['a1a2', 'a2a1', 'a1a2', 'a2a1']) {
    await myTurn()
    move(uci)
  }
  await waitFor(() => expect(status().dataset.outcome).toBe('failed'))
  expect(status().textContent).toBe('Belum berhasil. Remis karena posisi berulang tiga kali. Sasaran latihan ini skakmat, jadi remis belum cukup. Coba lagi.')
  expect(screen.queryByTestId('btn-next-drill')).toBeNull()
})

test('a "hold" drill asks the engine for a verdict after the last move', async () => {
  const hold = DRILLS.find((d) => d.id === 'gajah-beda-warna')!
  // the computer's Raja wanders off over light squares, so nothing repeats and nothing is ever in check
  const replies = ['e4d3', 'd3c2', 'c2b1', 'b1a2', 'a2b3', 'b3a4', 'a4b5', 'b5a6', 'a6b7']
  const engine = fakeEngine({ bestMove: vi.fn(async () => replies.shift()!) })
  const onProgress = open(hold.id, engine)

  expect(board.props!.orientation).toBe('b') // the player defends with Black
  expect(status().textContent).toBe(`Giliran Anda. Tahan posisi ini ${hold.holdMoves} langkah lagi.`)
  for (let i = 0; i < hold.holdMoves!; i++) {
    await myTurn()
    move(i % 2 ? 'e7f6' : 'f6e7') // the Gajah shuffles, still guarding the pawn
  }
  await waitFor(() => expect(status().dataset.outcome).toBe('success'))

  expect(engine.analyse).toHaveBeenCalledExactlyOnceWith(main().dataset.fen, 14)
  expect(engine.bestMove).toHaveBeenCalledTimes(hold.holdMoves! - 1)
  expect(status().textContent).toContain(`Anda bertahan ${hold.holdMoves} langkah`)
  expect(onProgress).toHaveBeenCalledExactlyOnceWith({ [hold.id]: true })
})

test('an engine that cannot answer shows the reload box', async () => {
  open(ladder.id, fakeEngine({ bestMove: vi.fn(async () => { throw new Error('engine: failed to load') }) }))
  move('b4b6')
  expect((await screen.findByTestId('engine-error')).textContent).toContain('Mesin catur gagal dimuat.')
})
