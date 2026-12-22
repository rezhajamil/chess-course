import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { BoardProps } from '../ui/Board'

// chessground needs a real layout, so the board is replaced by a stand-in that hands us its props
const shown = vi.hoisted(() => ({ board: null as BoardProps | null }))
vi.mock('../ui/Board', () => ({
  Board: (props: BoardProps) => {
    shown.board = props
    return null
  },
}))

import { OPENINGS } from './openings'
import { OpeningsScreen } from './OpeningsScreen'
import { expectedUci, turnAt } from './trainer'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const board = () => shown.board!
const main = () => screen.getByTestId('screen-openings')
const plies = () => Number(main().dataset.ply)
const drop = (uci: string) => act(() => board().onMove!(uci.slice(0, 2), uci.slice(2, 4)))
const wait = () => act(() => { vi.advanceTimersByTime(500) })
const byId = (id: string) => OPENINGS.find((o) => o.id === id)!

function open(id: string, progress = {}) {
  const onProgress = vi.fn()
  render(<OpeningsScreen progress={progress} onProgress={onProgress} onBack={() => {}} />)
  fireEvent.click(screen.getByTestId(`opening-${id}`))
  return onProgress
}

/** Plays the rest of the line without a mistake. */
function finish(id: string) {
  const opening = byId(id)
  while (plies() < opening.line.length) {
    if (turnAt(opening, plies()) === 'player') drop(expectedUci(opening, plies())!)
    else wait()
  }
}

test('the list shows every opening with its side and saved results', () => {
  render(<OpeningsScreen progress={{ italia: { learned: true, best: 80 } }} onProgress={() => {}} onBack={() => {}} />)
  for (const o of OPENINGS) expect(screen.getByTestId(`opening-${o.id}`).textContent).toContain(o.name)
  const italia = screen.getByTestId('opening-italia').textContent
  expect(italia).toContain('Anda bermain Putih')
  expect(italia).toContain('Sudah dipelajari')
  expect(italia).toContain('Nilai uji terbaik: 80%')
  expect(screen.getByTestId('opening-prancis').textContent).toContain('Anda bermain Hitam')
  expect(screen.getByTestId('opening-prancis').textContent).not.toContain('Sudah dipelajari')
})

test('Pelajari: shows the move and its idea, refuses other moves, plays the opponent, saves "learned"', () => {
  const italia = byId('italia')
  const onProgress = open('italia')
  expect(main().dataset.openingId).toBe('italia')
  expect(main().dataset.mode).toBe('')
  expect(board().dests).toBeUndefined() // nothing to move before a mode is chosen

  fireEvent.click(screen.getByTestId('btn-learn'))
  expect(main().dataset.mode).toBe('learn')
  expect(board().orientation).toBe('w')
  expect(board().arrow).toEqual({ from: 'e2', to: 'e4' })
  expect(screen.getByTestId('opening-idea').textContent).toContain(italia.line[0].idea)

  const start = board().fen
  drop('d2d4') // legal, but not this line
  expect(screen.getByTestId('opening-feedback').textContent).toBe('Di jalur ini langkahnya e4.')
  expect(board().fen).toBe(start)
  expect(plies()).toBe(0)

  drop('e2e4')
  expect(plies()).toBe(1)
  expect(screen.queryByTestId('opening-feedback')).toBeNull()
  expect(board().dests).toBeUndefined() // the opponent is to move
  expect(board().arrow).toBeNull()

  wait()
  expect(plies()).toBe(2)
  expect(board().lastMove).toEqual(['e7', 'e5'])
  expect(board().arrow).toEqual({ from: 'g1', to: 'f3' })
  const idea = screen.getByTestId('opening-idea').textContent
  expect(idea).toContain(italia.line[1].idea) // why the opponent played that
  expect(idea).toContain(italia.line[2].idea) // why the player's next move is played
  expect(idea).toContain('♘f3')

  drop('b1c3')
  expect(screen.getByTestId('opening-feedback').textContent).toBe('Di jalur ini langkahnya ♘f3.')

  expect(onProgress).not.toHaveBeenCalled()
  finish('italia')
  expect(screen.getByTestId('opening-done').textContent).toContain(italia.plans[0])
  expect(onProgress).toHaveBeenCalledExactlyOnceWith({ italia: { learned: true, best: 0 } })
})

test('Uji as Black: first move plays itself, the arrow only comes after two wrong tries, the score is saved', () => {
  const prancis = byId('prancis')
  const onProgress = open('prancis', { prancis: { learned: true, best: 40 } })
  fireEvent.click(screen.getByTestId('btn-test'))
  expect(board().orientation).toBe('b')
  expect(board().dests).toBeUndefined()
  expect(screen.getByTestId('opening-idea').textContent).not.toContain(prancis.line[1].idea)

  wait() // 1.e4 plays itself
  expect(plies()).toBe(1)
  expect(board().arrow).toBeNull()
  expect(screen.getByTestId('opening-idea').textContent).not.toContain(prancis.line[1].idea)

  drop('e7e5')
  expect(screen.getByTestId('opening-feedback').textContent).toBe('Belum tepat. Coba lagi.')
  expect(board().arrow).toBeNull()
  drop('c7c5')
  expect(screen.getByTestId('opening-feedback').textContent).toContain('Belum tepat. Coba lagi.')
  expect(board().arrow).toEqual({ from: 'e7', to: 'e6' })

  drop('e7e6')
  expect(plies()).toBe(2)
  expect(screen.getByTestId('opening-idea').textContent).toContain(prancis.line[1].idea) // shown after the move
  wait()
  expect(screen.getByTestId('opening-idea').textContent).toContain(prancis.line[1].idea) // still there with the reply
  expect(screen.getByTestId('opening-idea').textContent).not.toContain(prancis.line[3].idea)

  finish('prancis')
  expect(screen.getByTestId('opening-score').textContent).toBe('Nilai Anda: 90%') // 9 of 10 at the first try
  expect(onProgress).toHaveBeenCalledExactlyOnceWith({ prancis: { learned: true, best: 90 } })
})

test('switching mode or leaving cancels the opponent move that was on its way', () => {
  open('italia')
  fireEvent.click(screen.getByTestId('btn-learn'))
  drop('e2e4')
  fireEvent.click(screen.getByTestId('btn-test')) // back to the start, White to move
  wait()
  expect(plies()).toBe(0)
  expect(main().dataset.mode).toBe('test')

  drop('e2e4')
  fireEvent.click(screen.getByTestId('btn-back')) // to the list
  wait()
  expect(main().dataset.openingId).toBeUndefined()
  fireEvent.click(screen.getByTestId('opening-prancis'))
  expect(plies()).toBe(0)
  expect(main().dataset.mode).toBe('')
})
