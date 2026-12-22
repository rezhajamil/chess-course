import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReviewedMove } from '../types'
import { CoachCard } from './CoachCard'

afterEach(cleanup)

const FOOTER = 'Penjelasan ditulis AI · nilai langkah dihitung mesin catur'

const mv = (over: Partial<ReviewedMove> = {}): ReviewedMove => ({
  ply: 14,
  color: 'w',
  uci: 'f3g5',
  san: 'Ng5',
  fenBefore: '',
  fenAfter: '',
  whiteWinPctBefore: 55,
  whiteWinPctAfter: 20,
  loss: 35,
  grade: 'blunder',
  accuracy: 20,
  bestUci: 'c1e3',
  bestSan: 'Be3',
  bestLine: [],
  playedLine: [],
  note: 'Langkah ini merugikan besar. Lebih baik ♗e3.',
  ...over,
})

describe('CoachCard', () => {
  it('shows the heading with the grade as text and the automatic note, naming the better move once', () => {
    render(<CoachCard move={mv()} />)
    expect(screen.getByTestId('coach-heading').textContent).toBe('Langkah 8: ♘g5 · Blunder')
    const card = screen.getByTestId('coach-card').textContent!
    expect(card).toContain('Langkah ini merugikan besar.')
    expect(card.match(/Lebih baik/g)).toHaveLength(1) // the note says it; no second line
    expect(screen.queryByTestId('better-move')).toBeNull()
    expect(card).not.toContain(FOOTER)
  })

  it('shows the better-move line when the text above does not name it', () => {
    const { rerender } = render(<CoachCard move={mv({ ai: 'Kuda Anda mudah diusir.' })} hasKey hasLessons />)
    expect(screen.getByTestId('better-move').textContent).toContain('Lebih baik: ♗e3')
    rerender(<CoachCard move={mv({ grade: 'good', note: 'Langkah yang bagus.' })} />)
    expect(screen.getByTestId('better-move').textContent).toContain('Lebih baik: ♗e3')
  })

  it('shows the AI text instead of the note, with the footer', () => {
    render(<CoachCard move={mv({ ai: 'Kuda Anda mudah diusir.' })} hasKey hasLessons />)
    const card = screen.getByTestId('coach-card').textContent!
    expect(card).toContain('Kuda Anda mudah diusir.')
    expect(card).not.toContain('merugikan besar')
    expect(card).toContain(FOOTER)
    expect(screen.queryByTestId('btn-explain-move')).toBeNull()
  })

  it('hides the better-move line when the played move is the best one', () => {
    render(<CoachCard move={mv({ uci: 'c1e3', san: 'Be3', grade: 'best', note: 'Ini langkah terbaik di posisi ini.' })} />)
    expect(screen.queryByTestId('better-move')).toBeNull()
    expect(screen.getByTestId('coach-heading').textContent).toBe('Langkah 8: ♗e3 · Terbaik')
  })

  it('marks Black moves in the heading', () => {
    render(<CoachCard move={mv({ ply: 15, color: 'b', uci: 'h7h6', san: 'h6', grade: 'good' })} />)
    expect(screen.getByTestId('coach-heading').textContent).toBe('Langkah 8 (Hitam): h6 · Bagus')
  })

  it('offers the AI buttons only with a key', () => {
    const onExplain = vi.fn()
    const onAsk = vi.fn()
    const { rerender } = render(<CoachCard move={mv()} hasKey onExplain={onExplain} onAsk={onAsk} />)
    fireEvent.click(screen.getByTestId('btn-explain-move'))
    expect(onExplain).toHaveBeenCalledOnce()
    expect(screen.getByTestId('btn-ai-retry').textContent).toBe('Minta penjelasan AI')
    fireEvent.click(screen.getByTestId('btn-ai-retry'))
    expect(onAsk).toHaveBeenCalledOnce()

    rerender(<CoachCard move={mv()} />)
    expect(screen.queryByTestId('btn-explain-move')).toBeNull()
    expect(screen.queryByTestId('btn-ai-retry')).toBeNull()
    expect(screen.getByTestId('coach-card').textContent).toContain('Masukkan kunci AI di Pengaturan untuk penjelasan pelatih.')
  })

  it('shows the waiting line without buttons, then the error with a retry', () => {
    const { rerender } = render(<CoachCard move={mv()} hasKey busy />)
    expect(screen.getByTestId('ai-pending').textContent).toBe('Pelatih sedang menulis penjelasan…')
    expect(screen.queryByTestId('btn-ai-retry')).toBeNull()
    expect(screen.queryByTestId('btn-explain-move')).toBeNull()

    rerender(<CoachCard move={mv()} hasKey error="Kunci AI ditolak." askFailed />)
    expect(screen.queryByTestId('ai-pending')).toBeNull()
    expect(screen.getByTestId('ai-error').textContent).toBe('Kunci AI ditolak.')
    expect(screen.getByTestId('btn-ai-retry').textContent).toBe('Coba lagi')
    expect(screen.getByTestId('coach-card').textContent).toContain('Langkah ini merugikan besar.') // engine note stays
    expect(screen.queryByTestId('ai-error-detail')).toBeNull()
  })

  it('folds what the API said under the error', () => {
    render(<CoachCard move={mv()} hasKey error="Kunci AI ditolak." errorDetail="401 invalid x-api-key" askFailed />)
    const detail = screen.getByTestId('ai-error-detail') as HTMLDetailsElement
    expect(detail.open).toBe(false)
    expect(detail.textContent).toBe('Rincian teknis401 invalid x-api-key')
  })

  it('shows the start-position text when there is no move', () => {
    render(<CoachCard move={null} hasKey hasLessons />)
    expect(screen.getByTestId('coach-heading').textContent).toBe('Posisi awal. Tekan Berikutnya untuk mulai.')
    expect(screen.queryByTestId('btn-explain-move')).toBeNull()
  })
})
