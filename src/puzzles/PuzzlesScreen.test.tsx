import { afterEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Chess } from 'chess.js'
import { playUci } from '../training/position'
import type { BoardProps } from '../ui/Board'
import data from './data.json'
import { pick, type Puzzle } from './puzzle'

// chessground needs a real layout, so the board is replaced by a stand-in that hands its props to the test
const board = vi.hoisted(() => ({ props: null as BoardProps | null }))
vi.mock('../ui/Board', () => ({
  Board: (p: BoardProps) => {
    board.props = p
    return null
  },
}))

import { PuzzlesScreen } from './PuzzlesScreen'

afterEach(cleanup)

const all = data as Puzzle[]
const mate1 = pick(all, 'mateIn1', 0, {})!
const [setup, answer] = mate1.moves.split(' ')
const move = (uci: string) => act(() => board.props!.onMove!(uci.slice(0, 2), uci.slice(2, 4)))

function fenAfter(p: Puzzle, plies: number) {
  const chess = new Chess(p.fen)
  for (const uci of p.moves.split(' ').slice(0, plies)) playUci(chess, uci)
  return chess.fen()
}

async function open(theme: string, progress = {}, onProgress = vi.fn()) {
  render(<PuzzlesScreen progress={progress} onProgress={onProgress} onBack={() => {}} />)
  expect(screen.getByText('Memuat teka-teki…')).toBeTruthy()
  fireEvent.click(await screen.findByTestId(`theme-${theme}`))
  return onProgress
}

test('solving a mate-in-1 puzzle cleanly records it as solved', async () => {
  const onProgress = await open('mateIn1')

  expect(screen.getByTestId('screen-puzzles').dataset.puzzleId).toBe(mate1.id)
  expect(board.props!.fen).toBe(mate1.fen) // the start position first…
  expect(board.props!.dests).toBeUndefined()

  // …then the opponent's setup move plays itself
  const prompt = await screen.findByText(/^Giliran Anda \((Putih|Hitam)\)\. Cari langkah terbaik\.$/)
  expect(prompt.dataset.testid).toBe('puzzle-prompt')
  expect(board.props!.fen).toBe(fenAfter(mate1, 1))
  expect(board.props!.lastMove).toEqual([setup.slice(0, 2), setup.slice(2, 4)])
  expect(board.props!.orientation).toBe(board.props!.turn) // the board faces the player

  move(answer)

  expect(screen.getByTestId('puzzle-solved').textContent).toBe('Benar!')
  expect(board.props!.fen).toBe(fenAfter(mate1, 2))
  expect(board.props!.dests).toBeUndefined()
  expect(onProgress).toHaveBeenCalledExactlyOnceWith({ [mate1.id]: 'solved' })
  expect(screen.getByTestId('btn-retry')).toBeTruthy()

  // the next puzzle is a different one even though this test never feeds the saved progress back in
  fireEvent.click(screen.getByTestId('btn-next'))
  const nextId = screen.getByTestId('screen-puzzles').dataset.puzzleId
  expect(nextId).toBe(pick(all, 'mateIn1', 0, { [mate1.id]: 'solved' })!.id)
})

test('a wrong move is not applied and makes the puzzle count as failed; the answer is shown as an arrow', async () => {
  const onProgress = await open('mateIn1')
  await screen.findByText(/^Giliran Anda/)
  const fen = board.props!.fen

  const [from, tos] = [...board.props!.dests!].find(([f, ts]) => ts.some((t) => f + t !== answer.slice(0, 4)))!
  const wrong = from + tos.find((t) => from + t !== answer.slice(0, 4))!
  move(wrong)
  expect(screen.getByTestId('puzzle-feedback').textContent).toBe('Belum tepat. Coba lagi.')
  expect(board.props!.fen).toBe(fen)
  expect(onProgress).not.toHaveBeenCalled()

  expect(board.props!.arrow).toBeNull()
  fireEvent.click(screen.getByTestId('btn-answer'))
  expect(board.props!.arrow).toEqual({ from: answer.slice(0, 2), to: answer.slice(2, 4) })

  move(answer)
  expect(screen.getByTestId('puzzle-solved')).toBeTruthy()
  expect(onProgress).toHaveBeenCalledExactlyOnceWith({ [mate1.id]: 'failed' })
})

// 'promotion' starts with a puzzle whose last move goes through the piece picker
test.each(['all', 'promotion'] as const)('a longer puzzle (%s): the replies play themselves', async (group) => {
  const first = pick(all, group, 0, {})!
  const moves = first.moves.split(' ')
  expect(moves.length).toBeGreaterThan(2)
  if (group === 'promotion') expect(moves.at(-1)).toHaveLength(5)
  await open(group)
  expect(screen.getByTestId('screen-puzzles').dataset.puzzleId).toBe(first.id)

  for (let ply = 1; ply < moves.length; ply += 2) {
    await screen.findByText(/^Giliran Anda/)
    expect(board.props!.fen).toBe(fenAfter(first, ply))
    if (moves[ply].length === 5) { // a promotion goes through the piece picker
      move(moves[ply])
      fireEvent.click(screen.getByTestId(`promo-${moves[ply][4]}`))
    } else move(moves[ply])
  }
  // only Campuran names the pattern, because there the player was not told it beforehand
  expect(screen.getByTestId('puzzle-solved').textContent).toMatch(group === 'all' ? /^Benar! Pola teka-teki ini: .+\.$/ : /^Benar!$/)
  expect(board.props!.fen).toBe(fenAfter(first, moves.length))
})

test('a finished group says so and can be served again without touching the saved progress', async () => {
  const done = Object.fromEntries(all.filter((p) => p.theme === 'mateIn1').map((p) => [p.id, 'solved' as const]))
  const onProgress = await open('mateIn1', done)

  expect(screen.getByText('Semua teka-teki di kelompok ini sudah selesai.')).toBeTruthy()
  expect(screen.getByTestId('screen-puzzles').dataset.puzzleId).toBeUndefined()

  fireEvent.click(screen.getByTestId('btn-again'))
  expect(screen.getByTestId('screen-puzzles').dataset.puzzleId).toBe(mate1.id)
  expect(onProgress).not.toHaveBeenCalled()
})

test('the list shows how many puzzles of the chosen difficulty are done', async () => {
  render(<PuzzlesScreen progress={{ [mate1.id]: 'failed' }} onProgress={() => {}} onBack={() => {}} />)
  const card = await screen.findByTestId('theme-mateIn1')
  const total = all.filter((p) => p.theme === 'mateIn1' && p.rating < 1200).length
  expect(card.textContent).toContain(`1 dari ${total} selesai`)
  expect(screen.getByTestId('band-0').getAttribute('aria-pressed')).toBe('true')

  fireEvent.click(screen.getByTestId('band-2'))
  expect(screen.getByTestId('band-2').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByTestId('theme-mateIn1').textContent).toContain('0 dari ')
})
