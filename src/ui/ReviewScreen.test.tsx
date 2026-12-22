import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { Engine, GameRecord, Review } from '../types'

vi.mock('./Board', () => ({ Board: () => null })) // chessground needs a real layout
vi.mock('../review/runReview', () => ({ runReview: vi.fn() }))
vi.mock('../coach/coach', async (original) => ({
  ...(await original<typeof import('../coach/coach')>()),
  explainGame: vi.fn(),
}))

import { explainGame } from '../coach/coach'
import { runReview } from '../review/runReview'
import { ReviewScreen } from './ReviewScreen'

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const review: Review = {
  moves: [{
    ply: 0, color: 'w', uci: 'e2e4', san: 'e4',
    fenBefore: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    fenAfter: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
    whiteWinPctBefore: 52, whiteWinPctAfter: 52, loss: 0, grade: 'best', accuracy: 100,
    bestUci: 'e2e4', bestSan: 'e4', bestLine: ['e4'], playedLine: ['e5'], note: 'Ini langkah terbaik di posisi ini.',
  }],
  accuracy: { w: 100, b: 100 },
  counts: {
    w: { best: 1, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 },
    b: { best: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 },
  },
}
const game: GameRecord = { id: 'g1', startedAt: 0, playerColor: 'w', level: 1, moves: ['e2e4'], result: 'black', endReason: 'resign' }
const answer = { moves: [{ ply: 0, text: 'Penjelasan AI.' }], lessons: ['a', 'b', 'c'] }
const engine = {} as Engine
const noop = () => {}

function show(g: GameRecord, onUpdate: (g: GameRecord) => void) {
  return render(<ReviewScreen game={g} engine={engine} apiKey="kunci" onUpdate={onUpdate} onHome={noop} onSettings={noop} />)
}

test('an AI reply that arrives after the user left the screen is still saved', async () => {
  let reply!: (a: typeof answer) => void
  vi.mocked(explainGame).mockReturnValue(new Promise((resolve) => { reply = resolve }))
  const onUpdate = vi.fn()
  const { unmount } = show({ ...game, review }, onUpdate)

  fireEvent.click(screen.getByTestId('btn-ai-retry'))
  unmount()
  reply(answer)

  await waitFor(() => expect(onUpdate).toHaveBeenCalledOnce())
  const saved: GameRecord = onUpdate.mock.calls[0][0]
  expect(saved.id).toBe('g1')
  expect(saved.review!.lessons).toEqual(['a', 'b', 'c'])
  expect(saved.review!.moves[0].ai).toBe('Penjelasan AI.')
})

test('a new review asks the AI once; opening a reviewed game again asks nothing', async () => {
  vi.mocked(runReview).mockResolvedValue(review)
  vi.mocked(explainGame).mockResolvedValue(answer)
  const onUpdate = vi.fn()
  show(game, onUpdate)

  await waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(2)) // engine review, then the AI text
  expect(explainGame).toHaveBeenCalledOnce()

  cleanup()
  show({ ...game, review }, vi.fn()) // reviewed earlier, AI text never arrived
  await Promise.resolve()
  expect(runReview).toHaveBeenCalledOnce()
  expect(explainGame).toHaveBeenCalledOnce()
})
