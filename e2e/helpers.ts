import { expect, type Page, type Route } from '@playwright/test'
import { Chess } from 'chess.js'

export type Side = 'w' | 'b'

// A made-up value: the Claude API is mocked, so it is never sent anywhere real.
export const FAKE_KEY = 'kunci-uji-e2e-bukan-kunci-asli'
export const LESSONS = ['Pelajaran uji satu.', 'Pelajaran uji dua.', 'Pelajaran uji tiga.']
export const aiTextFor = (ply: number) => `Penjelasan uji untuk ply ${ply}.`

const plyItems = (page: Page) => page.locator('[data-testid="move-list"] [data-ply]')

/** Clicks the middle of a square ("e4"), working the position out from the board's size. */
export async function clickSquare(page: Page, square: string, orientation: Side = 'w') {
  const box = await page.locator('cg-board').boundingBox()
  if (!box) throw new Error('board not on screen')
  const size = box.width / 8
  let col = 'abcdefgh'.indexOf(square[0])
  let row = 8 - Number(square[1])
  if (orientation === 'b') [col, row] = [7 - col, 7 - row]
  await page.mouse.click(box.x + (col + 0.5) * size, box.y + (row + 0.5) * size)
}

export async function playMove(page: Page, from: string, to: string, orientation: Side = 'w') {
  await clickSquare(page, from, orientation)
  await clickSquare(page, to, orientation)
}

/** The moves of the game on the Play screen, as the app saved them. */
async function savedMoves(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const current = JSON.parse(localStorage.getItem('chess.current') ?? 'null')
    const newest = JSON.parse(localStorage.getItem('chess.games') ?? '[]')[0]
    return (current ?? newest)?.moves ?? []
  })
}

const ROLE = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

/** Waits until the board on screen shows the saved game's position after its first `plies` moves. */
export async function expectBoardAfter(page: Page, plies: number) {
  const chess = new Chess()
  for (const uci of (await savedMoves(page)).slice(0, plies)) chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
  const expected = chess.board().flat().filter((p) => p !== null)
    .map((p) => `${p.square}:${p.color === 'w' ? 'white' : 'black'} ${ROLE[p.type]}`).sort()
  // chessground keeps each piece's square and name on its element; pieces being animated away are skipped
  const shown = () => page.evaluate(() =>
    [...document.querySelectorAll('cg-board piece')]
      .filter((el) => !(el as any).cgFading)
      .map((el) => `${(el as any).cgKey}:${(el as any).cgPiece}`).sort())
  await expect.poll(shown, `board after ${plies} plies`).toEqual(expected)
}

/** A quiet legal move for the side to move (the computer's replies are not predictable, so it is picked live). */
export async function pickLegalMove(page: Page): Promise<{ from: string; to: string }> {
  const chess = new Chess()
  for (const uci of await savedMoves(page)) chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
  const legal = chess.moves({ verbose: true }).filter((m) => !m.promotion)
  const wanted = ['e2e4', 'g1f3', 'b1c3', 'd2d4', 'f1e2', 'd2d3', 'a2a3', 'h2h3']
  const move = wanted.map((w) => legal.find((m) => m.from + m.to === w)).find(Boolean) ?? legal[0]
  if (!move) throw new Error('no legal move: the game is already over')
  return move
}

/** Plays `count` moves as White, waiting for the computer's reply after each. */
export async function playMoves(page: Page, count: number) {
  for (let i = 0; i < count; i++) {
    const before = await plyItems(page).count()
    await expect(page.getByTestId('thinking')).toHaveCount(0)
    const { from, to } = await pickLegalMove(page)
    await playMove(page, from, to)
    await expect(plyItems(page)).toHaveCount(before + 2)
  }
}

export async function saveKey(page: Page) {
  await page.getByTestId('btn-settings').click()
  await page.getByTestId('input-api-key').fill(FAKE_KEY)
  await page.getByTestId('btn-save-key').click()
  await expect(page.getByTestId('key-status')).toContainText('tersimpan')
  await page.getByTestId('btn-home').click()
  await expect(page.getByTestId('screen-home')).toBeVisible()
}

export async function startGame(page: Page) {
  await page.getByTestId('btn-new-game').click()
  await page.getByTestId('level-1').click()
  await page.getByTestId('color-w').click()
  await page.getByTestId('btn-start').click()
  await expect(page.getByTestId('screen-play')).toBeVisible()
}

export async function resign(page: Page) {
  await page.getByTestId('btn-resign').click()
  await page.getByTestId('btn-resign-yes').click()
  await expect(page.getByTestId('game-result')).toHaveText('Anda menyerah.')
}

/** True when the page is wider than the screen, i.e. it scrolls sideways. */
export const scrollsSideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
}

/**
 * Stands in for the Claude API. 'ok' answers every listed "[ply N]" in the shape coach.ts parses;
 * 'fail' answers 401. Returns a live record of the real (POST) requests it received.
 */
export async function mockClaude(page: Page, mode: 'ok' | 'fail') {
  const seen = { posts: 0, plies: [] as number[] }
  await page.route('https://api.anthropic.com/**', async (route: Route) => {
    const request = route.request()
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS })
    seen.posts++
    if (mode === 'fail') {
      return route.fulfill({
        status: 401,
        headers: CORS,
        contentType: 'application/json',
        body: JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' }, request_id: 'req_uji' }),
      })
    }
    const body = request.postDataJSON()
    const plies = [...String(body.messages[0].content).matchAll(/\[ply (\d+)\]/g)].map((m) => Number(m[1]))
    const wholeGame = 'lessons' in (body.output_config?.format?.schema?.properties ?? {})
    if (wholeGame) seen.plies = plies
    const answer = wholeGame
      ? { moves: plies.map((ply) => ({ text: aiTextFor(ply), ply })), lessons: LESSONS }
      : { text: aiTextFor(plies[0]) }
    return route.fulfill({
      status: 200,
      headers: CORS,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'msg_uji', type: 'message', role: 'assistant', model: body.model,
        content: [{ type: 'text', text: JSON.stringify(answer) }],
        stop_reason: 'end_turn', stop_sequence: null, stop_details: null,
        usage: { input_tokens: 1, output_tokens: 1 },
      }),
    })
  })
  return seen
}
