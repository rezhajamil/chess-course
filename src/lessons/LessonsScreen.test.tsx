import { afterEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { BoardProps } from '../ui/Board'
import type { Chapter } from './lesson'

// chessground needs a real layout, so the board is replaced by a stand-in that keeps its last props.
let board: BoardProps
vi.mock('../ui/Board', () => ({
  Board: (props: BoardProps) => {
    board = props
    return null
  },
}))

// vi.mock is hoisted above the imports, so what its factory needs has to be hoisted as well
const START = vi.hoisted(() => 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
vi.mock('./content', () => ({
  CHAPTERS: [
    {
      id: 'uji',
      title: 'Bab uji',
      summary: 'Ringkasan bab.',
      lessons: [
        {
          id: 'uji-satu',
          title: 'Pelajaran satu',
          summary: 'Isi pelajaran satu.',
          steps: [
            { kind: 'text', text: 'Paragraf pertama.\n\nParagraf kedua.', fen: START, arrows: [['e2', 'e4']], marks: ['e4'] },
            { kind: 'move', prompt: 'Majukan pion Raja.', fen: START, accept: ['e2e4'], hint: 'Pion di depan Raja.', explain: 'Pion itu menguasai pusat.' },
            { kind: 'text', text: 'Ringkasan\n\nSelesai sudah.' },
          ],
        },
        {
          id: 'uji-promosi',
          title: 'Pelajaran promosi',
          summary: 'Isi pelajaran promosi.',
          steps: [
            { kind: 'move', prompt: 'Jadikan pion Menteri.', fen: '8/4P1k1/8/8/8/8/8/4K3 w - - 0 1', accept: ['e7e8q'], hint: 'Maju.', explain: 'Pion menjadi Menteri.' },
          ],
        },
      ],
    },
    { id: 'kosong', title: 'Bab kosong', summary: 'Belum ada isinya.', lessons: [] },
  ] satisfies Chapter[],
}))

import { LessonsScreen } from './LessonsScreen'

afterEach(cleanup)

const noop = () => {}
const stepEl = () => screen.getByTestId('lesson-step')
const move = (from: string, to: string) => act(() => board.onMove!(from, to))

test('the list shows chapters that have lessons and marks finished lessons', () => {
  render(<LessonsScreen progress={{ 'uji-satu': true }} onProgress={noop} onBack={noop} />)

  expect(screen.getByText('Bab uji')).toBeTruthy()
  expect(screen.queryByText('Bab kosong')).toBeNull()
  expect(screen.getByTestId('lesson-uji-satu').textContent).toContain('✓')
  expect(screen.getByTestId('lesson-uji-promosi').textContent).not.toContain('✓')
})

test('a lesson is walked step by step and recorded at the end', () => {
  const onProgress = vi.fn()
  render(<LessonsScreen progress={{ lama: true }} onProgress={onProgress} onBack={noop} />)
  fireEvent.click(screen.getByTestId('lesson-uji-satu'))

  // step 1: text with a position, its arrows and circles
  expect(stepEl().dataset.step).toBe('0')
  expect(stepEl().dataset.kind).toBe('text')
  expect(screen.getByText('Langkah 1 dari 3')).toBeTruthy()
  expect(screen.getByTestId('lesson-text').querySelectorAll('p')).toHaveLength(2)
  expect(board.arrows).toEqual([['e2', 'e4']])
  expect(board.marks).toEqual(['e4'])
  expect(board.dests).toBeUndefined() // nothing to move on a text step
  expect(screen.getByTestId('btn-prev')).toHaveProperty('disabled', true)

  // step 2: an exercise
  fireEvent.click(screen.getByTestId('btn-continue'))
  expect(stepEl().dataset.kind).toBe('move')
  expect(screen.queryByTestId('btn-continue')).toBeNull()
  expect(screen.queryByTestId('lesson-feedback')).toBeNull()

  move('d2', 'd4') // wrong: not applied, the hint appears
  expect(board.fen).toBe(START)
  expect(screen.getByTestId('lesson-feedback').textContent).toBe('Pion di depan Raja.')
  expect(screen.queryByTestId('btn-show')).toBeNull()

  move('g1', 'f3') // second wrong try: the answer can be shown
  expect(board.arrows).toBeUndefined()
  fireEvent.click(screen.getByTestId('btn-show'))
  expect(board.arrows).toEqual([['e2', 'e4']])

  move('e2', 'e4') // right: applied and explained
  expect(board.fen).toContain('4P3')
  expect(board.dests).toBeUndefined()
  expect(screen.getByTestId('lesson-explain').textContent).toBe('Pion itu menguasai pusat.')

  // step 3: the last step finishes the lesson
  fireEvent.click(screen.getByTestId('btn-continue'))
  expect(stepEl().dataset.step).toBe('2')
  expect(screen.getByTestId('btn-continue').textContent).toBe('Selesai')
  expect(onProgress).not.toHaveBeenCalled()

  fireEvent.click(screen.getByTestId('btn-continue'))
  expect(onProgress).toHaveBeenCalledExactlyOnceWith({ lama: true, 'uji-satu': true })
  expect(screen.getByTestId('lesson-uji-satu')).toBeTruthy() // back on the list
})

test('"Kembali" returns to the previous step with a fresh exercise', () => {
  render(<LessonsScreen progress={{}} onProgress={noop} onBack={noop} />)
  fireEvent.click(screen.getByTestId('lesson-uji-satu'))
  fireEvent.click(screen.getByTestId('btn-continue'))
  move('d2', 'd4')

  fireEvent.click(screen.getByTestId('btn-prev'))
  expect(stepEl().dataset.step).toBe('0')

  fireEvent.click(screen.getByTestId('btn-continue'))
  expect(screen.queryByTestId('lesson-feedback')).toBeNull()
})

test('a promotion asks for the piece before the move is judged', () => {
  render(<LessonsScreen progress={{}} onProgress={noop} onBack={noop} />)
  fireEvent.click(screen.getByTestId('lesson-uji-promosi'))

  move('e7', 'e8')
  fireEvent.click(screen.getByTestId('promo-n')) // a Knight is not the accepted move
  expect(screen.getByTestId('lesson-feedback')).toBeTruthy()

  move('e7', 'e8')
  fireEvent.click(screen.getByTestId('promo-q'))
  expect(screen.getByTestId('lesson-explain')).toBeTruthy()
  expect(screen.getByText('Benar: e8=♕')).toBeTruthy()
})

test('the back button leaves a lesson first, then the screen', () => {
  const onBack = vi.fn()
  render(<LessonsScreen progress={{}} onProgress={noop} onBack={onBack} />)
  fireEvent.click(screen.getByTestId('lesson-uji-satu'))

  fireEvent.click(screen.getByTestId('btn-back'))
  expect(onBack).not.toHaveBeenCalled()
  expect(screen.getByTestId('lesson-uji-satu')).toBeTruthy()

  fireEvent.click(screen.getByTestId('btn-back'))
  expect(onBack).toHaveBeenCalledOnce()
})
