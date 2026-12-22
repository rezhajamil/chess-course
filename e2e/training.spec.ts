import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { Chess } from 'chess.js'
import { playMove, scrollsSideways, type Side } from './helpers'

import { CHAPTERS } from '../src/lessons/content'
import { OPENINGS } from '../src/openings/openings'
// @ts-expect-error plain JS helper without types
import { startEngine } from '../scripts/sf.mjs'

interface PuzzleRow { id: string; fen: string; moves: string }
const puzzles: PuzzleRow[] = JSON.parse(readFileSync(new URL('../src/puzzles/data.json', import.meta.url), 'utf8'))

async function openTraining(page: Page, module: 'puzzles' | 'endgames' | 'lessons' | 'openings') {
  await page.goto('/')
  await page.getByTestId('btn-training').click()
  await page.getByTestId(`card-${module}`).click()
  await expect(page.getByTestId(`screen-${module}`)).toBeVisible()
}

/** True while a piece (not one being animated away) stands on the square. */
const pieceOn = (page: Page, square: string) =>
  page.evaluate((sq) => [...document.querySelectorAll('cg-board piece')]
    .some((el) => (el as any).cgKey === sq && !(el as any).cgFading), square)

async function playUci(page: Page, uci: string, side: Side) {
  await playMove(page, uci.slice(0, 2), uci.slice(2, 4), side)
  if (uci[4]) await page.getByTestId(`promo-${uci[4]}`).click()
}

test('training menu opens every module and comes back', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('btn-training').click()
  for (const module of ['lessons', 'puzzles', 'openings', 'endgames']) {
    await page.getByTestId(`card-${module}`).click()
    await expect(page.getByTestId(`screen-${module}`)).toBeVisible()
    expect(await scrollsSideways(page)).toBe(false)
    await page.getByTestId('btn-back').click()
    await expect(page.getByTestId('screen-training')).toBeVisible()
  }
  await page.getByTestId('btn-back').click()
  await expect(page.getByTestId('screen-home')).toBeVisible()
})

test('puzzle: a wrong try, then the mate in 1, and the result survives a reload', async ({ page }) => {
  await openTraining(page, 'puzzles')
  await page.getByTestId('band-0').click()
  await page.getByTestId('theme-mateIn1').click()

  const main = page.getByTestId('screen-puzzles')
  await expect(main).toHaveAttribute('data-puzzle-id', /.+/)
  const id = await main.getAttribute('data-puzzle-id')
  const puzzle = puzzles.find((p) => p.id === id)!
  const [setup, answer] = puzzle.moves.split(' ')
  const chess = new Chess(puzzle.fen)
  chess.move({ from: setup.slice(0, 2), to: setup.slice(2, 4), promotion: setup[4] })
  const side = chess.turn()

  // the opponent's setup move is played by the app; wait for it before moving
  await expect(page.getByTestId('puzzle-prompt')).toContainText('Giliran Anda')
  await expect.poll(() => pieceOn(page, setup.slice(0, 2))).toBe(false)
  expect(await scrollsSideways(page)).toBe(false)

  // a legal move that is neither the answer nor another mate must be refused and leave the piece where it was
  const wrong = chess.moves({ verbose: true }).find((m) => !m.san.includes('#') && !m.promotion && m.from + m.to !== answer.slice(0, 4))!
  await playUci(page, wrong.from + wrong.to, side)
  await expect(page.getByTestId('puzzle-feedback')).toContainText('Belum tepat')
  await expect.poll(() => pieceOn(page, wrong.from)).toBe(true)

  await playUci(page, answer, side)
  await expect(page.getByTestId('puzzle-solved')).toBeVisible()

  await page.reload()
  await page.getByTestId('btn-training').click()
  await page.getByTestId('card-puzzles').click()
  await page.getByTestId('band-0').click()
  await expect(page.getByTestId('theme-mateIn1')).toContainText('1 dari')
})

/** Plays the player's moves of an opening line as the app's ply counter advances; the opponent's moves play themselves. */
async function walkOpening(page: Page, id: string) {
  const opening = OPENINGS.find((o) => o.id === id)!
  const main = page.getByTestId('screen-openings')
  const chess = new Chess()
  for (const [ply, { san }] of opening.line.entries()) {
    await expect(main).toHaveAttribute('data-ply', String(ply))
    const move = chess.move(san)
    if (move.color !== opening.side) continue
    // the board must have caught up with the opponent's last move before the player's click
    await expect.poll(() => pieceOn(page, move.from)).toBe(true)
    await playUci(page, move.from + move.to + (move.promotion ?? ''), opening.side)
  }
  await expect(main).toHaveAttribute('data-ply', String(opening.line.length))
}

test('opening: learn a White line, then score 100% on a Black line from memory', async ({ page }) => {
  await openTraining(page, 'openings')
  await page.getByTestId('opening-italia').click()
  await page.getByTestId('btn-learn').click()

  // a legal move that is not the line's move is refused and says which move the line wants
  await playUci(page, 'd2d4', 'w')
  await expect(page.getByTestId('opening-feedback')).toContainText('Di jalur ini')
  await expect(page.getByTestId('screen-openings')).toHaveAttribute('data-ply', '0')

  await walkOpening(page, 'italia')
  await expect(page.getByTestId('opening-done')).toBeVisible()
  expect(await scrollsSideways(page)).toBe(false)

  await page.getByTestId('btn-back').click()
  await expect(page.getByTestId('opening-italia')).toContainText('Sudah dipelajari')

  await page.getByTestId('opening-sisilia-najdorf').click()
  await page.getByTestId('btn-test').click()
  await walkOpening(page, 'sisilia-najdorf')
  await expect(page.getByTestId('opening-score')).toHaveText('Nilai Anda: 100%')

  await page.reload()
  await page.getByTestId('btn-training').click()
  await page.getByTestId('card-openings').click()
  await expect(page.getByTestId('opening-sisilia-najdorf')).toContainText('100%')
  await expect(page.getByTestId('opening-italia')).toContainText('Sudah dipelajari')
})

// Every lesson is walked from first step to last on the real board, so each exercise's answer is
// proven playable there (castling, captures, promotions), not just legal on paper.
for (const chapter of CHAPTERS) {
  test(`lessons: every step of chapter "${chapter.id}" can be completed`, async ({ page }) => {
    test.skip(chapter.lessons.length === 0, 'chapter has no lessons yet')
    await openTraining(page, 'lessons')
    for (const [n, lesson] of chapter.lessons.entries()) {
      await page.getByTestId(`lesson-${lesson.id}`).click()
      const stepBox = page.getByTestId('lesson-step')
      for (const [i, step] of lesson.steps.entries()) {
        await expect(stepBox, `${lesson.id} step ${i + 1}`).toHaveAttribute('data-step', String(i))
        if (step.kind === 'move') {
          const chess = new Chess(step.fen)
          const side = step.orientation ?? chess.turn()
          if (n === 0 && i === lesson.steps.findIndex((s) => s.kind === 'move')) {
            // once per chapter: a wrong move is refused, shows the hint, and the piece stays put
            const wrong = chess.moves({ verbose: true }).find((m) => !m.promotion && !step.accept.some((a) => a.startsWith(m.from + m.to)))!
            await playUci(page, wrong.from + wrong.to, side)
            await expect(page.getByTestId('lesson-feedback')).toContainText(step.hint)
            await expect.poll(() => pieceOn(page, wrong.from)).toBe(true)
          }
          await playUci(page, step.accept[0], side)
          await expect(page.getByTestId('lesson-explain'), `${lesson.id} step ${i + 1}: answer accepted`).toBeVisible()
        }
        if (i === 0) expect(await scrollsSideways(page), `${lesson.id} fits the screen`).toBe(false)
        await page.getByTestId('btn-continue').click()
      }
      await expect(page.getByTestId(`lesson-${lesson.id}`)).toContainText('✓')
    }
    await page.reload()
    await page.getByTestId('btn-training').click()
    await expect(page.getByTestId('card-lessons')).toContainText(`${chapter.lessons.length} pelajaran selesai`)
  })
}

/** Plays a drill against the app's computer, choosing the player's moves with Stockfish in Node, until the drill is decided. */
async function playDrill(page: Page, id: string) {
  await page.getByTestId(`drill-${id}`).click()
  const main = page.getByTestId('screen-endgames')
  const status = page.getByTestId('drill-status')
  const side = (await main.getAttribute('data-fen'))!.split(' ')[1] as Side
  const engine = startEngine()
  try {
    for (let i = 0; i < 80; i++) {
      // the player's turn again, or the drill is over
      await expect.poll(async () =>
        (await status.getAttribute('data-outcome')) !== 'playing' || (await main.getAttribute('data-fen'))!.split(' ')[1] === side,
      { timeout: 20_000 }).toBe(true)
      if ((await status.getAttribute('data-outcome')) !== 'playing') break
      const fen = (await main.getAttribute('data-fen'))!
      const [best] = await engine.analyse(fen, { depth: 14 })
      await expect.poll(() => pieceOn(page, best.move.slice(0, 2))).toBe(true)
      await playUci(page, best.move, side)
      await expect.poll(() => main.getAttribute('data-fen')).not.toBe(fen)
    }
  } finally {
    engine.quit()
  }
  await expect(status).toHaveAttribute('data-outcome', 'success')
}

test('endgame drills: a mate, a promotion and a held draw against the real computer', async ({ page }) => {
  await openTraining(page, 'endgames')
  for (const id of ['mat-dua-benteng', 'pion-aturan-kotak', 'pion-bertahan']) {
    await playDrill(page, id)
    expect(await scrollsSideways(page)).toBe(false)
    await page.getByTestId('btn-back').click()
    await expect(page.getByTestId(`drill-${id}`)).toContainText('✓')
  }
  await page.reload()
  await page.getByTestId('btn-training').click()
  await expect(page.getByTestId('card-endgames')).toContainText('3 latihan selesai')
})
