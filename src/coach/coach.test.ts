import { describe, expect, it, vi } from 'vitest'
import type { GameRecord, Grade, Review, ReviewedMove } from '../types'
import {
  COACH_ERROR_TEXT, CoachError, buildGameRequest, buildMoveRequest, explainGame, explainMove,
  parseGameResponse, parseMoveResponse, pliesToExplain, testKey,
} from './coach'

const KEY = 'sk-test-key-123'

function move(ply: number, grade: Grade, winBefore = 50): ReviewedMove {
  return {
    ply, color: ply % 2 === 0 ? 'w' : 'b', uci: 'e2e4', san: `S${ply}`, fenBefore: '', fenAfter: '',
    whiteWinPctBefore: winBefore, whiteWinPctAfter: winBefore, loss: grade === 'blunder' ? 23.4 : 0,
    grade, accuracy: 90, bestUci: 'g1f3', bestSan: `B${ply}`, bestLine: [`B${ply}`, 'Nc6'], playedLine: ['Qxg5'], note: '',
  }
}

// White is the player. Black moves (odd plies) must never be picked.
const grades: [Grade, number][] = [
  ['best', 52], ['blunder', 50], ['inaccuracy', 50], ['mistake', 50], ['best', 90], ['best', 50],
  ['mistake', 50], ['good', 50], ['best', 55], ['good', 50], ['best', 48], ['good', 50],
  ['good', 50], ['good', 50], ['blunder', 50], ['good', 50], ['best', 70],
]
const review: Review = {
  moves: grades.map(([g, w], ply) => move(ply, g, w)),
  accuracy: { w: 80, b: 95 },
  counts: { w: {}, b: {} } as Review['counts'],
}
const game: GameRecord = {
  id: 'g1', startedAt: 0, playerColor: 'w', level: 3, moves: review.moves.map(m => m.uci),
  result: 'black', endReason: 'checkmate',
}
const PLIES = [0, 2, 6, 8, 10, 14]

/** A full successful Messages API body whose text block holds `json`. */
function apiBody(json: unknown, stop_reason = 'end_turn') {
  return {
    id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-opus-5-6',
    content: [{ type: 'thinking', thinking: '', signature: 'x' }, { type: 'text', text: typeof json === 'string' ? json : JSON.stringify(json) }],
    stop_reason, stop_sequence: null, stop_details: null, usage: { input_tokens: 1, output_tokens: 1 },
  }
}
const goodGame = { moves: [{ text: 'Penjelasan ♘g5.', ply: 2 }, { text: 'Bagus.', ply: 8 }], lessons: ['a', 'b', 'c'] }

function fakeFetch(status: number, body: unknown) {
  return vi.fn(async (_url: unknown, _init?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => body })) as unknown as typeof fetch & ReturnType<typeof vi.fn>
}
const apiError = (type: string, message: string) => ({ type: 'error', error: { type, message }, request_id: 'req_1' })

async function kindOf(p: Promise<unknown>) {
  try { await p } catch (e) { return e instanceof CoachError ? e.kind : `not a CoachError: ${e}` }
  return 'resolved'
}
function kindOfSync(fn: () => unknown) {
  try { fn() } catch (e) { return e instanceof CoachError ? e.kind : `not a CoachError: ${e}` }
  return 'returned'
}

describe('pliesToExplain', () => {
  it('picks the player\'s weak moves plus the 3 best moves from the most equal positions, ascending', () => {
    expect(pliesToExplain(game, review)).toEqual(PLIES)
  })
  it('only ever picks the player\'s colour', () => {
    const black = pliesToExplain({ ...game, playerColor: 'b' }, review)
    expect(black).toEqual([1, 3, 5])
  })
})

describe('request', () => {
  it('builds a structured-output request for the model with the listed plies in the user text', () => {
    const body = buildGameRequest(game, review) as any
    expect(body.model).toBe('claude-opus-5-6')
    expect(body.output_config.format.type).toBe('json_schema')
    expect(body.output_config.format.schema.additionalProperties).toBe(false)
    expect(body.max_tokens).toBeGreaterThanOrEqual(8000)
    expect(body.thinking).toBeUndefined()
    expect(body.temperature).toBeUndefined()
    const text: string = body.messages[0].content
    for (const ply of PLIES) expect(text).toContain(`[ply ${ply}]`)
    for (const ply of [1, 4, 12, 16]) expect(text).not.toContain(`[ply ${ply}]`)
    expect(text).toContain('1. S0 S1 2. S2 S3')
    expect(text).toContain('Blunder')
    expect(body.system).toMatch(/Indonesian/)
  })

  it('sends the four headers and never puts the key in the body', async () => {
    const f = fakeFetch(200, apiBody(goodGame))
    await explainGame(KEY, game, review, f)
    const [url, init] = f.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.anthropic.com/v1/messages')
    expect(init.method).toBe('POST')
    const h = init.headers as Record<string, string>
    expect(h['x-api-key']).toBe(KEY)
    expect(h['anthropic-version']).toBeTruthy()
    expect(h['content-type']).toBe('application/json')
    expect(h['anthropic-dangerous-direct-browser-access']).toBe('true')
    expect(init.body as string).not.toContain(KEY)
    expect(JSON.parse(init.body as string).model).toBe('claude-opus-5-6')
  })

  it('builds a single-move request', () => {
    const body = buildMoveRequest(game, review, 14) as any
    expect(body.messages[0].content).toContain('[ply 14]')
    expect(body.messages[0].content).not.toContain('[ply 2]')
    expect(body.output_config.format.schema.required).toEqual(['text'])
  })
})

describe('explainGame', () => {
  it('returns the parsed explanation on success', async () => {
    expect(await explainGame(KEY, game, review, fakeFetch(200, apiBody(goodGame)))).toEqual({
      moves: [{ ply: 2, text: 'Penjelasan ♘g5.' }, { ply: 8, text: 'Bagus.' }], lessons: ['a', 'b', 'c'],
    })
  })

  it('sends no request without a key', async () => {
    const f = fakeFetch(200, apiBody(goodGame))
    expect(await kindOf(explainGame('  ', game, review, f))).toBe('no-key')
    expect(f).not.toHaveBeenCalled()
  })

  it('keeps what the API said as the error detail, without the key', async () => {
    const f = fakeFetch(401, apiError('authentication_error', `invalid x-api-key ${KEY}`))
    const e = await explainGame(KEY, game, review, f).catch((x: unknown) => x)
    expect((e as CoachError).detail).toBe('401 invalid x-api-key ***')
  })

  it('maps a rejected fetch to offline', async () => {
    const f = vi.fn(async () => { throw new TypeError('Failed to fetch') }) as unknown as typeof fetch
    expect(await kindOf(explainGame(KEY, game, review, f))).toBe('offline')
  })

  it.each([
    [401, apiError('authentication_error', 'invalid x-api-key'), 'bad-key'],
    [403, apiError('permission_error', 'no access'), 'bad-key'],
    [402, apiError('billing_error', 'payment issue'), 'no-credit'],
    [400, apiError('invalid_request_error', 'Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits.'), 'no-credit'],
    [400, apiError('invalid_request_error', 'max_tokens: must be positive'), 'server'],
    [429, apiError('rate_limit_error', 'slow down'), 'rate-limit'],
    [500, apiError('api_error', 'oops'), 'server'],
    [529, apiError('overloaded_error', 'Overloaded'), 'server'],
    [404, apiError('not_found_error', 'nope'), 'server'],
    [413, 'not json at all', 'server'],
  ])('maps HTTP %i %j to %s', async (status, body, kind) => {
    expect(await kindOf(explainGame(KEY, game, review, fakeFetch(status, body)))).toBe(kind)
  })

  it('maps a 200 that is not JSON to bad-response', async () => {
    const f = vi.fn(async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('x') } })) as unknown as typeof fetch
    expect(await kindOf(explainGame(KEY, game, review, f))).toBe('bad-response')
  })
})

describe('parseGameResponse', () => {
  it('throws refused on a refusal stop reason, even with empty content', () => {
    expect(kindOfSync(() => parseGameResponse({ ...apiBody(''), content: [], stop_reason: 'refusal' }, PLIES))).toBe('refused')
  })
  it.each([
    ['text that is not JSON', apiBody('Maaf, ini bukan JSON')],
    ['2 lessons', apiBody({ ...goodGame, lessons: ['a', 'b'] })],
    ['an empty lesson', apiBody({ ...goodGame, lessons: ['a', ' ', 'c'] })],
    ['an unexpected ply', apiBody({ ...goodGame, moves: [{ ply: 4, text: 'x' }] })],
    ['an empty move text', apiBody({ ...goodGame, moves: [{ ply: 2, text: '' }] })],
    ['moves not an array', apiBody({ moves: null, lessons: ['a', 'b', 'c'] })],
    ['output cut off at max_tokens', apiBody(goodGame, 'max_tokens')],
    ['schema_enforcement_failed', { ...apiBody(''), content: [], stop_reason: 'schema_enforcement_failed' }],
    ['no text block', { ...apiBody(''), content: [] }],
    ['a body that is not a message', null],
  ])('throws bad-response on %s', (_name, body) => {
    expect(kindOfSync(() => parseGameResponse(body, PLIES))).toBe('bad-response')
  })
  it('allows missing plies', () => {
    expect(parseGameResponse(apiBody({ moves: [], lessons: ['a', 'b', 'c'] }), PLIES).moves).toEqual([])
  })
})

describe('explainMove / parseMoveResponse', () => {
  it('returns the text', async () => {
    expect(await explainMove(KEY, game, review, 14, fakeFetch(200, apiBody({ text: 'Karena ♕xg5.' })))).toBe('Karena ♕xg5.')
  })
  it('throws on refusal and on an empty text', () => {
    expect(kindOfSync(() => parseMoveResponse({ ...apiBody(''), stop_reason: 'refusal' }))).toBe('refused')
    expect(kindOfSync(() => parseMoveResponse(apiBody({ text: '' })))).toBe('bad-response')
  })
})

describe('testKey', () => {
  it('resolves on 200 with a tiny request', async () => {
    const f = fakeFetch(200, apiBody('hai', 'max_tokens'))
    await expect(testKey(KEY, f)).resolves.toBeUndefined()
    expect(JSON.parse((f.mock.calls[0] as [string, RequestInit])[1].body as string).max_tokens).toBeLessThanOrEqual(64)
  })
  it('throws bad-key on 401 and no-key when empty', async () => {
    expect(await kindOf(testKey(KEY, fakeFetch(401, apiError('authentication_error', 'invalid x-api-key'))))).toBe('bad-key')
    expect(await kindOf(testKey('', fakeFetch(200, {})))).toBe('no-key')
  })
})

describe('COACH_ERROR_TEXT', () => {
  it('has the agreed Indonesian sentence for every kind', () => {
    expect(COACH_ERROR_TEXT).toEqual({
      'no-key': 'Kunci AI belum dimasukkan. Masukkan di Pengaturan.',
      offline: 'Tidak ada sambungan internet.',
      'bad-key': 'Kunci AI ditolak. Periksa lagi kuncinya di Pengaturan.',
      'no-credit': 'Saldo AI habis. Isi saldo di akun Anthropic Anda.',
      'rate-limit': 'AI sedang sibuk. Coba lagi sebentar lagi.',
      refused: 'AI tidak memberi penjelasan untuk permainan ini.',
      'bad-response': 'Jawaban AI tidak bisa dibaca. Coba lagi.',
      server: 'Layanan AI sedang bermasalah. Coba lagi nanti.',
    })
    expect(new CoachError('offline').message).toBe(COACH_ERROR_TEXT.offline)
  })
})
