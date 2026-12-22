import { expect, test, type Page } from '@playwright/test'
import {
  FAKE_KEY, LESSONS, aiTextFor, expectBoardAfter, mockClaude, pickLegalMove, playMove, playMoves, resign, saveKey, scrollsSideways, startGame,
} from './helpers'

const MOVES = 4 // the player's moves; the computer answers each, so 8 plies in all

const plyItems = (page: Page) => page.locator('[data-testid="move-list"] [data-ply]')
const dots = (page: Page) => page.locator('[data-testid="move-list"] [data-testid="grade-dot"]')

/** Key → new game (level 1, White) → 4 moves → resign → open the review and wait for the engine pass. */
async function playAndReview(page: Page, projectName: string) {
  const phone = projectName === 'phone'
  await page.goto('/')
  await expect(page.getByTestId('empty-history')).toBeVisible()
  await saveKey(page)
  await startGame(page)
  await playMoves(page, MOVES)
  await resign(page)

  // A finished game must not accept moves.
  const { from, to } = await pickLegalMove(page)
  await playMove(page, from, to)
  await page.waitForTimeout(400)
  await expect(plyItems(page)).toHaveCount(MOVES * 2)
  await expect(page.getByTestId('thinking')).toHaveCount(0)
  if (phone) expect(await scrollsSideways(page), 'play screen scrolls sideways').toBe(false)

  await page.getByTestId('btn-review').click()
  const started = Date.now()
  await expect(page.getByTestId('review-progress')).toBeVisible()
  await expect(page.getByTestId('review-progress')).toHaveCount(0, { timeout: 150_000 })
  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  console.log(`[${projectName}] engine review: ${seconds} s for ${MOVES * 2 + 1} positions`)

  // The engine's part: every move graded, summary and graph on screen.
  await expect(plyItems(page)).toHaveCount(MOVES * 2)
  await expect(dots(page)).toHaveCount(MOVES * 2)
  await expect(page.getByTestId('accuracy')).toHaveText(/Ketepatan langkah Anda: \d+%/)
  await expect(page.getByTestId('eval-graph')).toBeVisible()
  await expect(page.getByTestId('coach-card')).toBeVisible()
}

test('review with AI explanations, kept after a reload without asking the AI again', async ({ page }, info) => {
  const claude = await mockClaude(page, 'ok')
  await playAndReview(page, info.project.name)

  for (const lesson of LESSONS) await expect(page.getByTestId('lessons')).toContainText(lesson)
  await expect(page.getByTestId('ai-pending')).toHaveCount(0)
  await expect(page.getByTestId('ai-error')).toHaveCount(0)
  expect(claude.posts).toBe(1)
  expect(claude.plies.length).toBeGreaterThan(0)

  // Previous / next move the coach card.
  const heading = page.getByTestId('coach-heading')
  const first = await heading.textContent()
  await page.getByTestId('btn-next').click()
  await expect(heading).not.toHaveText(first!)
  await page.getByTestId('btn-prev').click()
  await expect(heading).toHaveText(first!)

  // The board follows the selected move, forwards and backwards.
  await plyItems(page).nth(MOVES * 2 - 1).click()
  await expectBoardAfter(page, MOVES * 2)
  await plyItems(page).nth(0).click()
  await expectBoardAfter(page, 1)
  await page.getByTestId('btn-prev').click()
  await expect(heading).toHaveText('Posisi awal. Tekan Berikutnya untuk mulai.')
  await expectBoardAfter(page, 0)

  // A move the AI explained shows the AI's text.
  const ply = claude.plies[0]
  await plyItems(page).nth(ply).click()
  await expect(page.getByTestId('coach-card')).toContainText(aiTextFor(ply))
  if (info.project.name === 'phone') expect(await scrollsSideways(page), 'review screen scrolls sideways').toBe(false)

  // Reload: the game is in the history and opens with everything already there.
  await page.reload()
  await expect(page.getByTestId('screen-home')).toBeVisible()
  await expect(page.getByTestId('btn-continue')).toHaveCount(0)
  await expect(page.getByTestId('game-item')).toHaveCount(1)
  await expect(page.getByTestId('game-item')).toContainText('Kalah')
  await expect(page.getByTestId('game-item')).toContainText('Ketepatan')
  await page.getByTestId('game-item').click()
  await expect(page.getByTestId('screen-review')).toBeVisible()
  expect(await page.getByTestId('review-progress').count()).toBe(0) // no second engine pass
  await expect(dots(page)).toHaveCount(MOVES * 2)
  await expect(page.getByTestId('lessons')).toContainText(LESSONS[0])
  await plyItems(page).nth(ply).click()
  await expect(page.getByTestId('coach-card')).toContainText(aiTextFor(ply))
  await page.waitForTimeout(1000)
  expect(claude.posts, 'the AI was asked again after the reload').toBe(1)
})

test('when the AI refuses the key, the engine review still works', async ({ page }, info) => {
  const claude = await mockClaude(page, 'fail')
  await playAndReview(page, info.project.name)

  await expect(page.getByTestId('ai-error')).toHaveText('Kunci AI ditolak. Periksa lagi kuncinya di Pengaturan.')
  await expect(page.getByTestId('btn-ai-retry')).toHaveText('Coba lagi')
  const detail = page.getByTestId('ai-error-detail')
  await expect(detail.locator('summary')).toHaveText('Rincian teknis')
  await expect(detail).toContainText('401 invalid x-api-key')
  expect(await page.getByTestId('screen-review').textContent()).not.toContain(FAKE_KEY)
  expect(claude.posts).toBe(1)

  await expect(dots(page)).toHaveCount(MOVES * 2)
  await expect(page.getByTestId('eval-graph')).toBeVisible()
  await expect(page.getByTestId('accuracy')).toBeVisible()
  await expect(page.getByTestId('lessons')).toHaveCount(0)
  if (info.project.name === 'phone') expect(await scrollsSideways(page), 'review screen scrolls sideways').toBe(false)

  // Still usable: stepping through the moves works.
  const heading = page.getByTestId('coach-heading')
  const first = await heading.textContent()
  await page.getByTestId('btn-next').click()
  await expect(heading).not.toHaveText(first!)
})

test('an unfinished game continues after a reload', async ({ page }) => {
  await page.goto('/')
  await startGame(page)
  await playMoves(page, 1)

  await page.reload()
  await expect(page.getByTestId('screen-home')).toBeVisible()
  await page.getByTestId('btn-continue').click()
  await expect(page.getByTestId('screen-play')).toBeVisible()
  await expect(plyItems(page)).toHaveCount(2)

  await playMoves(page, 1) // the engine still answers after the reload
  await expect(plyItems(page)).toHaveCount(4)
})
