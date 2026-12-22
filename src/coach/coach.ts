import { GRADE_LABEL } from '../types'
import type { GameRecord, Review, ReviewedMove } from '../types'

// Request/response shapes follow the Claude docs as read on 2026-12-22:
// structured-outputs(/later-models), effort, thinking/reference/configuration, handling-stop-reasons, api/errors.
const API_URL = 'https://api.anthropic.com/v1/messages'
const API_VERSION = '2026-10-21'
const MODEL = 'claude-opus-5-6'

export type CoachErrorKind = 'no-key' | 'offline' | 'bad-key' | 'no-credit' | 'rate-limit' | 'refused' | 'bad-response' | 'server'

export const COACH_ERROR_TEXT: Record<CoachErrorKind, string> = {
  'no-key': 'Kunci AI belum dimasukkan. Masukkan di Pengaturan.',
  offline: 'Tidak ada sambungan internet.',
  'bad-key': 'Kunci AI ditolak. Periksa lagi kuncinya di Pengaturan.',
  'no-credit': 'Saldo AI habis. Isi saldo di akun Anthropic Anda.',
  'rate-limit': 'AI sedang sibuk. Coba lagi sebentar lagi.',
  refused: 'AI tidak memberi penjelasan untuk permainan ini.',
  'bad-response': 'Jawaban AI tidak bisa dibaca. Coba lagi.',
  server: 'Layanan AI sedang bermasalah. Coba lagi nanti.',
}

export class CoachError extends Error {
  kind: CoachErrorKind
  /** What the API itself said, for debugging. Never contains the key. */
  detail?: string
  constructor(kind: CoachErrorKind, detail?: string) {
    super(COACH_ERROR_TEXT[kind])
    this.name = 'CoachError'
    this.kind = kind
    this.detail = detail
  }
}

export interface GameExplanation { moves: { ply: number; text: string }[]; lessons: string[] }

const SYSTEM = `You are a patient chess coach for an adult club-level learner who has just finished a game against a computer opponent. You explain selected moves of that game.

Ground rules:
- Explain ONLY from the engine data you are given: the grade, the win-chance loss, the engine's best move, and the two engine lines. Never invent a tactic, threat, plan or evaluation that those lines do not show. If the lines do not show why a move is weak, say plainly what the engine preferred and what its line does, without guessing further.
- For a weak move (Kurang tepat, Keliru, Blunder): say what the played move allowed (use the line after the played move) and why the engine's move is better (use the best line).
- For a move graded Terbaik: say why it works, using the best line.
- Write in everyday Indonesian, 2-3 sentences per move, warm and direct, no jargon and no engine numbers other than the ones given. Use the grade words exactly as given.
- Write pieces as figurines (K=♔, Q=♕, R=♖, B=♗, N=♘, pawns have no symbol) and squares like "g5", for example "♘g5" or "♕xf7".
- "lessons" (game request only): exactly 3 short, general, actionable takeaways from this game, in Indonesian, each one sentence the learner can apply in the next game.
- Return one entry for every [ply N] block you are given, copying N into "ply".`

const moveSchema = { type: 'object', properties: { text: { type: 'string' } }, required: ['text'], additionalProperties: false }
// "ply" is listed after the long free-text "text" on purpose: on models later than 5.5 an array can
// stop after its first item when each item ends in long free text (structured-outputs/later-models).
const gameSchema = {
  type: 'object',
  properties: {
    moves: {
      type: 'array',
      items: { type: 'object', properties: { text: { type: 'string' }, ply: { type: 'integer' } }, required: ['text', 'ply'], additionalProperties: false },
    },
    lessons: { type: 'array', items: { type: 'string' } },
  },
  required: ['moves', 'lessons'],
  additionalProperties: false,
}

export function pliesToExplain(game: GameRecord, review: Review): number[] {
  const mine = review.moves.filter(m => m.color === game.playerColor)
  const weak = mine.filter(m => m.grade === 'inaccuracy' || m.grade === 'mistake' || m.grade === 'blunder')
  const best = mine.filter(m => m.grade === 'best')
    .sort((a, b) => Math.abs(a.whiteWinPctBefore - 50) - Math.abs(b.whiteWinPctBefore - 50))
    .slice(0, 3)
  return [...new Set([...weak, ...best].map(m => m.ply))].sort((a, b) => a - b)
}

const moveNo = (m: ReviewedMove) => `${Math.floor(m.ply / 2) + 1}${m.color === 'w' ? '.' : '...'}`

function describeGame(game: GameRecord, review: Review): string {
  const outcome = game.result === null ? 'not finished'
    : game.result === 'draw' ? 'draw'
    : (game.result === 'white') === (game.playerColor === 'w') ? 'the learner won' : 'the learner lost'
  const sans = review.moves.map(m => (m.color === 'w' ? `${Math.floor(m.ply / 2) + 1}. ` : '') + m.san).join(' ')
  return `Learner played: ${game.playerColor === 'w' ? 'White' : 'Black'}
Opponent: computer, level ${game.level} of 8
Result: ${outcome}${game.endReason ? ` (${game.endReason})` : ''}
All moves: ${sans}`
}

function describeMove(m: ReviewedMove): string {
  return `[ply ${m.ply}] ${moveNo(m)} ${m.san}
grade: ${GRADE_LABEL[m.grade]}
win chance lost: ${m.loss.toFixed(1)} points
engine's best move: ${m.bestSan ?? 'unknown'}
best line: ${m.bestLine.join(' ') || '-'}
line after the played move: ${m.playedLine.join(' ') || '-'}`
}

function request(maxTokens: number, schema: object, user: string, effort = 'medium'): object {
  // No prompt caching on purpose: one short call per game, nothing is re-sent.
  // No `thinking` field: Opus 5.6 always thinks adaptively and rejects "disabled"; effort is the depth control.
  return {
    model: MODEL,
    max_tokens: maxTokens,
    system: SYSTEM,
    messages: [{ role: 'user', content: user }],
    output_config: { effort, format: { type: 'json_schema', schema } },
  }
}

export function buildGameRequest(game: GameRecord, review: Review): object {
  const plies = pliesToExplain(game, review)
  const blocks = review.moves.filter(m => plies.includes(m.ply)).map(describeMove).join('\n\n')
  // max_tokens caps thinking + answer together and costs nothing unused. 8000 covers thinking and the lessons;
  // ~400 per move is about twice a 3-sentence answer (docs: leave room for twice the expected output).
  return request(Math.min(32000, 8000 + 400 * plies.length), gameSchema,
    `${describeGame(game, review)}\n\nExplain these moves, then give the 3 lessons.\n\n${blocks}`)
}

export function buildMoveRequest(game: GameRecord, review: Review, ply: number): object {
  const m = review.moves.find(x => x.ply === ply)
  if (!m) throw new Error(`ply ${ply} is not in the review`)
  return request(4000, moveSchema, `${describeGame(game, review)}\n\nExplain this one move.\n\n${describeMove(m)}`)
}

/** The JSON value inside a successful Messages API body, or a CoachError. */
function answer(body: unknown): any {
  const b = body as { stop_reason?: unknown; content?: unknown } | null
  if (b?.stop_reason === 'refusal') throw new CoachError('refused')
  // Docs: parse only on end_turn; max_tokens and schema_enforcement_failed leave cut-off or empty content.
  if (b?.stop_reason !== 'end_turn' || !Array.isArray(b.content)) throw new CoachError('bad-response', `stop_reason: ${String(b?.stop_reason)}`)
  const text = b.content.findLast((c: any) => c?.type === 'text')?.text
  try {
    return JSON.parse(text)
  } catch {
    throw new CoachError('bad-response', 'text is not JSON')
  }
}

const filled = (s: unknown): s is string => typeof s === 'string' && s.trim() !== ''

export function parseGameResponse(body: unknown, expectedPlies: number[]): GameExplanation {
  const a = answer(body)
  const ok = Array.isArray(a?.moves) && Array.isArray(a.lessons)
    && a.lessons.length === 3 && a.lessons.every(filled)
    && a.moves.every((m: any) => expectedPlies.includes(m?.ply) && filled(m.text))
  if (!ok) throw new CoachError('bad-response', 'unexpected shape')
  return { moves: a.moves.map((m: any) => ({ ply: m.ply, text: m.text })), lessons: a.lessons }
}

export function parseMoveResponse(body: unknown): string {
  const text = answer(body)?.text
  if (!filled(text)) throw new CoachError('bad-response', 'unexpected shape')
  return text
}

function kindForStatus(status: number, type: unknown, message: string): CoachErrorKind {
  if (status === 401 || status === 403) return 'bad-key'
  if (status === 429) return 'rate-limit'
  // Docs list 402 billing_error; the "credit balance is too low" message has no documented status, so match both.
  if (status === 402 || (status === 400 && (type === 'billing_error' || /credit balance|billing/i.test(message)))) return 'no-credit'
  return 'server'
}

async function call(apiKey: string, body: object, fetchImpl: typeof fetch = fetch): Promise<unknown> {
  if (!apiKey.trim()) throw new CoachError('no-key')
  let res: Response
  try {
    res = await fetchImpl(API_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey.trim(),
        'anthropic-version': API_VERSION,
        'content-type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify(body),
    })
  } catch (e) {
    throw new CoachError('offline', String(e)) // e.g. "TypeError: Failed to fetch" (no network, or the browser blocked the call)
  }
  const json: any = await res.json().catch(() => undefined)
  if (res.ok) {
    if (json === undefined) throw new CoachError('bad-response', 'body is not JSON')
    return json
  }
  const message = typeof json?.error?.message === 'string' ? json.error.message : ''
  // The API does not echo the key, but the detail is shown on screen, so make sure of it.
  throw new CoachError(kindForStatus(res.status, json?.error?.type, message), `${res.status} ${message}`.replaceAll(apiKey.trim(), '***'))
}

export async function explainGame(apiKey: string, game: GameRecord, review: Review, fetchImpl?: typeof fetch): Promise<GameExplanation> {
  return parseGameResponse(await call(apiKey, buildGameRequest(game, review), fetchImpl), pliesToExplain(game, review))
}

export async function explainMove(apiKey: string, game: GameRecord, review: Review, ply: number, fetchImpl?: typeof fetch): Promise<string> {
  return parseMoveResponse(await call(apiKey, buildMoveRequest(game, review, ply), fetchImpl))
}

/** Smallest billable request: resolves if the API accepts the key, throws CoachError otherwise. */
export async function testKey(apiKey: string, fetchImpl?: typeof fetch): Promise<void> {
  await call(apiKey, { model: MODEL, max_tokens: 16, messages: [{ role: 'user', content: 'Hai' }], output_config: { effort: 'low' } }, fetchImpl)
}
