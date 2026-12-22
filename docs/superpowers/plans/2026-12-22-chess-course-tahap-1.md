# Chess Course Tahap 1 (Play + Review) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A browser-only chess app (Indonesian UI) where the owner plays Stockfish at 8 levels and reviews finished games move by move with engine grades and Claude-written explanations.

**Architecture:** Vite + React + TypeScript single-page app, no server, no router (one `screen` state in `App.tsx`). Pure logic lives in small folders (`game`, `review`, `storage`, `coach`) with injected dependencies so everything except the Stockfish worker and chessground is unit-testable. Shared contracts live in `src/types.ts` and must not be changed by any task without updating this plan.

**Tech Stack:** Vite 8, React 19, TypeScript, vitest + jsdom, Playwright, vite-plugin-pwa, chess.js 1.x, chessground 9.x, stockfish 19.x (`stockfish-19-lite-single.js/.wasm`), Claude Messages API (`claude-opus-5-6`) called with `fetch` from the browser.

**Spec:** `docs/superpowers/specs/2026-12-22-chess-course-tahap-1-design.md` — read it first. **Reference project for config style:** `../poker-course` (same stack). **Layout mockup:** `../.superpowers/brainstorm/90778-1797926342/content/layout-ulasan-v3.html`.

**Rules for every task**
- TDD for pure logic: write the test, see it fail, implement, see it pass.
- Touch only the files your task lists. Do **not** run `git commit`, `git add`, or switch branches: several tasks run at the same time in this folder; the coordinator commits.
- All on-screen text is Indonesian, everyday wording, no jargon. Grade labels: `best`→"Terbaik", `good`→"Bagus", `inaccuracy`→"Kurang tepat", `mistake`→"Keliru", `blunder`→"Blunder".
- No new dependencies beyond those listed in Task 1.
- Finish by running the verification commands in your task and report their real output.

---

## File map

| File | Responsibility | Task |
|---|---|---|
| `package.json`, `vite.config.ts`, `tsconfig*.json`, `playwright.config.ts`, `index.html`, `public/icon.svg`, `scripts/copy-stockfish.mjs` | Project scaffold | 1 |
| `src/types.ts` | Shared contracts (below, verbatim) | 1 |
| `src/main.tsx`, `src/App.tsx` (stub in Task 1, real in Task 7) | Entry | 1, 7 |
| `src/game/game.ts` + test | Game state over chess.js | 2 |
| `src/review/classify.ts`, `src/review/runReview.ts` + tests | Grading and review orchestration | 3 |
| `src/engine/uci.ts`, `src/engine/index.ts` + test | Stockfish worker wrapper | 4 |
| `src/storage/storage.ts` + test | localStorage persistence | 5 |
| `src/coach/coach.ts` + test | Claude prompt, call, validation | 6 |
| `src/ui/Board.tsx`, `PromotionPicker.tsx`, `MoveList.tsx`, `figurine.ts`, `HomeScreen.tsx`, `NewGameScreen.tsx`, `PlayScreen.tsx`, `styles.css`, `src/App.tsx` | Board + play flow + app shell | 7 |
| `src/ui/ReviewScreen.tsx`, `EvalBar.tsx`, `EvalGraph.tsx`, `CoachCard.tsx`, `SettingsScreen.tsx`, `review.css` | Review + settings | 8 |
| `e2e/play-review.spec.ts`, `e2e/helpers.ts` | End-to-end test, integration fixes, build | 9 |

## Shared contracts — `src/types.ts` (verbatim)

```ts
export type Color = 'w' | 'b'
export type Level = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
export type GameResult = 'white' | 'black' | 'draw'
export type EndReason = 'checkmate' | 'resign' | 'stalemate' | 'repetition' | 'fifty-move' | 'insufficient'
export type Grade = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder'

export const GRADES: Grade[] = ['best', 'good', 'inaccuracy', 'mistake', 'blunder']
export const GRADE_LABEL: Record<Grade, string> = {
  best: 'Terbaik', good: 'Bagus', inaccuracy: 'Kurang tepat', mistake: 'Keliru', blunder: 'Blunder',
}

/** One game. `moves` are UCI strings ("e2e4", "e7e8q") from the standard start position. */
export interface GameRecord {
  id: string
  startedAt: number
  playerColor: Color
  level: Level
  moves: string[]
  result: GameResult | null      // null while in progress
  endReason: EndReason | null
  review?: Review
}

/** Engine output, always from White's point of view (positive = good for White). */
export interface AnalysisResult {
  cp: number | null              // centipawns, null when mate is set
  mate: number | null            // moves to mate; >0 White mates, <0 Black mates
  bestMove: string               // UCI
  pv: string[]                   // UCI, starts with bestMove
}

export interface Engine {
  bestMove(fen: string, level: Level): Promise<string>
  analyse(fen: string, depth: number): Promise<AnalysisResult>
  dispose(): void
}

export interface ReviewedMove {
  ply: number                    // 0-based index into GameRecord.moves
  color: Color
  uci: string
  san: string                    // plain SAN, e.g. "Ng5"
  fenBefore: string
  fenAfter: string
  whiteWinPctBefore: number      // 0..100, best play from fenBefore
  whiteWinPctAfter: number       // 0..100, best play from fenAfter
  loss: number                   // win% lost by the mover, >= 0
  grade: Grade
  accuracy: number               // 0..100
  bestUci: string | null         // engine best move in fenBefore
  bestSan: string | null
  bestLine: string[]             // SAN, up to 6 plies, engine line from fenBefore
  playedLine: string[]           // SAN, up to 6 plies, engine line from fenAfter (the reply)
  note: string                   // automatic one-line Indonesian sentence
  ai?: string                    // Claude explanation
}

export interface Review {
  moves: ReviewedMove[]
  accuracy: Record<Color, number>
  counts: Record<Color, Record<Grade, number>>
  lessons?: string[]             // 3 takeaways from Claude
}

export interface Settings {
  apiKey: string                 // '' when not set
  lastLevel: Level
  lastColor: Color | 'random'
}
```

---

### Task 1: Scaffold

**Files:** everything in the first three rows of the file map.

- [ ] Create the Vite React-TS project in the current folder (it already has `.git`, `.gitignore`, `docs/`; keep them). Mirror `../poker-course` for `tsconfig*.json`, `.oxlintrc.json`, script names (`dev`, `build` = `tsc -b && vite build`, `preview`, `test` = `vitest run`, `lint`).
- [ ] Dependencies: `react`, `react-dom`, `chess.js`, `chessground`, `stockfish`. Dev: same set as poker-course (`vite`, `@vitejs/plugin-react`, `typescript`, `vitest`, `jsdom`, `@testing-library/react`, `@playwright/test`, `vite-plugin-pwa`, `oxlint`, `@types/*`). No `motion`, no `@dnd-kit`, no `phe`.
- [ ] `scripts/copy-stockfish.mjs`: copies `node_modules/stockfish/bin/stockfish-19-lite-single.js` and `.wasm` into `public/stockfish/`. Wire as `"postinstall"` and run it once. Add `public/stockfish/` to `.gitignore`.
- [ ] `vite.config.ts`: like poker-course, manifest name "Chess Course", short_name "Catur", `lang: 'id'`, theme `#2a3442`, background `#1f2733`; PWA `workbox.globPatterns` must include `**/*.{js,css,html,svg,wasm}` and `maximumFileSizeToCacheInBytes: 4_000_000` so the engine works offline. vitest `environment: 'jsdom'`, `include: ['src/**/*.test.{ts,tsx}']`.
- [ ] `playwright.config.ts`: copy poker-course's (port 4173, `phone` and `laptop` projects, `serviceWorkers: 'block'`).
- [ ] `src/types.ts`: the verbatim block above. `src/App.tsx`: a stub rendering `<h1>Chess Course</h1>`. `src/main.tsx`: mounts App. `index.html` with `lang="id"`, viewport meta, title "Chess Course". `public/icon.svg`: a simple knight-free geometric icon (a green and cream 2×2 checker).
- [ ] Verify: `npm install`, `npx tsc -b`, `npm run build`, `ls public/stockfish` shows both files. Report output.

### Task 2: `src/game/game.ts`

Pure functions over `GameRecord`; every function replays `moves` in a fresh `Chess()` (cheap, no hidden state).

```ts
export function newGame(playerColor: Color, level: Level): GameRecord   // id = crypto.randomUUID(), startedAt = Date.now()
export function chessAt(moves: string[]): Chess                         // replay; throws Error('illegal move: <uci>') on bad input
export function fenOf(moves: string[]): string
export function turnOf(moves: string[]): Color
export function legalDests(moves: string[]): Map<string, string[]>      // from → [to], empty when game over
export function needsPromotion(moves: string[], from: string, to: string): boolean
export function applyMove(g: GameRecord, uci: string): GameRecord       // returns a new record; sets result/endReason when the move ends the game; throws on illegal or when g.result !== null
export function undoPlayerMove(g: GameRecord): GameRecord               // drop plies until the player's last move is removed; unchanged if the player has not moved or the game is over
export function resign(g: GameRecord): GameRecord                       // result = opponent of playerColor, endReason 'resign'
export function sanList(moves: string[]): string[]
export function inCheck(moves: string[]): boolean
export function lastMoveSquares(moves: string[]): [string, string] | null
```

EndReason mapping from chess.js: `isCheckmate` → `checkmate` (winner = side that just moved); `isStalemate` → `stalemate`; `isThreefoldRepetition` → `repetition`; `isInsufficientMaterial` → `insufficient`; otherwise `isDraw` → `fifty-move`. All draws → result `'draw'`.

- [ ] Tests (`src/game/game.test.ts`), written first: start FEN and 20 legal dests' sources; `applyMove` rejects `e2e5`; fool's mate `f2f3 e7e5 g2g4 d8h4` → result `black`, `checkmate`, `legalDests` empty; promotion detection (`needsPromotion` true for a pawn reaching the last rank from a constructed move list, false for `e2e4`) and `e7e8q`-style move applied; `undoPlayerMove` as White after `e2e4 e7e5` → `[]`, as Black after `e2e4` → unchanged `['e2e4']`, as Black after `e2e4 e7e5 g1f3` → `['e2e4']`; `resign` as White → `black`/`resign`; `sanList(['e2e4','e7e5','g1f3'])` → `['e4','e5','Nf3']`; stalemate from a short known sequence or by asserting mapping with a 10-move stalemate game (`e2e3 a7a5 d1h5 a8a6 h5a5 h7h5 h2h4 a6h6 a5c7 f7f6 c7d7 e8f7 d7b7 d8d3 b7b8 d3h7 b8c8 f7g6 c8e6`) → `draw`/`stalemate`; `applyMove` throws after the game is over.
- [ ] Verify: `npx vitest run src/game` and `npx tsc -b`.

### Task 3: `src/review/classify.ts` and `src/review/runReview.ts`

```ts
// classify.ts — pure, no imports except types
export function whiteWinPct(a: { cp: number | null; mate: number | null }): number
//   mate > 0 → 100; mate < 0 → 0; else 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1)
export function lossFor(color: Color, whiteBefore: number, whiteAfter: number): number
//   mover's win% before minus after, clamped to >= 0 (mover's win% = white% for 'w', 100 - white% for 'b')
export function gradeFor(loss: number, playedIsBest: boolean): Grade
//   playedIsBest || loss < 2 → best; < 10 → good; < 20 → inaccuracy; < 30 → mistake; else blunder
export function accuracyFor(loss: number): number
//   clamp(103.1668 * Math.exp(-0.04354 * loss) - 3.1669, 0, 100)
export function noteFor(grade: Grade, bestSanFigurine: string | null): string
//   best: "Ini langkah terbaik di posisi ini."
//   good: "Langkah yang bagus."
//   inaccuracy: "Kurang tepat. Lebih baik <best>."   mistake: "Langkah ini keliru. Lebih baik <best>."
//   blunder: "Langkah ini merugikan besar. Lebih baik <best>."   (omit the "Lebih baik" sentence when best is null)
export function summarize(moves: ReviewedMove[]): Pick<Review, 'accuracy' | 'counts'>
//   accuracy per color = mean of that color's move accuracies (100 when the color has no moves), rounded to 1 decimal
export function toFigurine(san: string): string
//   K→♔ Q→♕ R→♖ B→♗ N→♘ for the leading piece letter and for promotion ("e8=Q" → "e8=♕"); "O-O" unchanged

// runReview.ts
export const REVIEW_DEPTH = 14
export async function runReview(
  engine: Pick<Engine, 'analyse'>,
  game: GameRecord,
  onProgress?: (done: number, total: number) => void,
): Promise<Review>
```

`runReview` algorithm: build the N+1 FENs with chess.js. For each position: if it is terminal (checkmate → white win% 100 or 0 for the winner; any draw → 50) do not call the engine (bestUci null, lines empty); otherwise `engine.analyse(fen, REVIEW_DEPTH)` once. Special case: if the game ended by `resign`, the last position is not terminal and is analysed normally. Then for move i: before = position i, after = position i+1; `playedIsBest = uci === before.bestMove`; convert UCI lines to SAN with chess.js (max 6 plies; stop silently at the first illegal move); `note = noteFor(grade, bestSan && toFigurine(bestSan))`. Call `onProgress(done, N+1)` after each position.

- [ ] Tests first (`classify.test.ts`): `whiteWinPct({cp:0})`=50; `{cp:100}`≈59.1 (±0.1); `{mate:3}`=100; `{mate:-1}`=0; `lossFor('b', 40, 70)`=30 and `lossFor('w', 40, 70)`=0; `gradeFor` at 0/true, 1.9, 2, 9.9, 10, 19.9, 20, 29.9, 30, and `gradeFor(25, true)`='best'; `accuracyFor(0)`=100 (clamped), `accuracyFor(100)`=0 (clamped), `accuracyFor(10)`≈63.6 (±0.2); each `noteFor` string incl. null best; `summarize` counts and means; `toFigurine('Nf3')`='♘f3', `'exd8=Q+'`→`'exd8=♕+'`, `'O-O'`, `'e4'`.
- [ ] Tests first (`runReview.test.ts`) with a fake engine returning scripted results keyed by FEN: a 2-move game where White's move matches `bestMove` (grade best, loss 0) and Black's reply drops White% from 50 to 85 (blunder, loss 35, `bestSan` set, `note` contains "Lebih baik"); fool's-mate game: engine is called 4 times not 5, the last move's `whiteWinPctAfter` is 0; resigned game: engine called N+1 times; `onProgress` called N+1 times ending at (N+1, N+1); a pv containing an illegal move is truncated, not thrown.
- [ ] Verify: `npx vitest run src/review` and `npx tsc -b`.

### Task 4: `src/engine/`

```ts
// uci.ts — pure
export function parseInfo(line: string): { depth: number; cp: number | null; mate: number | null; pv: string[] } | null
//   parses "info depth 14 seldepth 20 multipv 1 score cp 31 nodes … pv e2e4 e7e5 …"; "score mate -3"; returns null for lines without both "score" and "pv" (also ignore "upperbound"/"lowerbound" lines)
export function parseBestMove(line: string): string | null   // "bestmove e2e4 ponder e7e5" → "e2e4"; "bestmove (none)" → null
export function sideToMove(fen: string): Color
export const LEVELS: Record<Level, { skill: number; movetime: number }>
//   1:{0,50} 2:{3,100} 3:{6,150} 4:{9,250} 5:{12,400} 6:{15,600} 7:{18,800} 8:{20,1000}

// index.ts
export function createEngine(workerFactory?: () => Worker): Engine
```

`createEngine` default factory: `new Worker(import.meta.env.BASE_URL + 'stockfish/stockfish-19-lite-single.js')` (a classic worker script that talks UCI over `postMessage` strings; the `.wasm` sits next to it). Behaviour: lazy start on first call (`uci` → wait `uciok`, `isready` → wait `readyok`); one search at a time via an internal promise queue; each search sends `ucinewgame`-free `setoption name Skill Level value N`, `position fen <fen>`, then `go movetime T` (bestMove) or `go depth D` with Skill Level 20 (analyse); resolves on `bestmove`. `analyse` keeps the last `parseInfo` result, flips `cp`/`mate` sign when `sideToMove(fen) === 'b'` so the result is White's point of view, and rejects with `Error('engine: no result')` if `bestmove` is `(none)`. Worker `onerror` rejects the pending search with `Error('engine: failed to load')`. `dispose()` terminates the worker.

- [ ] Tests first (`uci.test.ts`): the parse cases above; `LEVELS` table; and `createEngine` with a fake Worker class (records posted messages, lets the test emit lines): handshake order, `bestMove` resolves with the move and sent `Skill Level value 0` + `go movetime 50` at level 1, `analyse` for a black-to-move FEN flips `cp 50` → `-50` and `mate 2` → `-2`, two overlapping calls run strictly one after the other, worker error rejects.
- [ ] Verify: `npx vitest run src/engine` and `npx tsc -b`.

### Task 5: `src/storage/storage.ts`

Keys: `chess.settings`, `chess.current`, `chess.games`. `MAX_GAMES = 100`.

```ts
export const DEFAULT_SETTINGS: Settings   // { apiKey: '', lastLevel: 3, lastColor: 'w' }
export function loadSettings(): Settings   // merges stored partial over defaults; corrupt JSON → defaults
export function saveSettings(s: Settings): void
export function loadCurrent(): GameRecord | null
export function saveCurrent(g: GameRecord | null): void   // null removes the key
export function loadGames(): GameRecord[]                 // newest first; corrupt → []
export function saveGame(g: GameRecord): void             // upsert by id, sort by startedAt desc, keep MAX_GAMES; on QuotaExceededError drop the oldest game and retry until it fits or the list is just [g]
export function getGame(id: string): GameRecord | null
```

Anything read that is not the expected shape (not an object / not an array / record missing `id` or `moves` array) is treated as corrupt for that item only.

- [ ] Tests first (`storage.test.ts`, jsdom localStorage, cleared in `beforeEach`): defaults; round-trips; corrupt JSON in each key; partial settings merged; upsert replaces by id; ordering; cap at 100 keeps newest; quota: stub `Storage.prototype.setItem` to throw a `DOMException('…','QuotaExceededError')` until the payload has ≤ 2 games and assert the oldest were dropped; `saveCurrent(null)` removes.
- [ ] Verify: `npx vitest run src/storage` and `npx tsc -b`.

### Task 6: `src/coach/coach.ts`

Before coding, read the Claude docs (use the docs MCP tool `search_docs`/`get_doc` if available, else WebFetch on platform.claude.com): `/docs/en/models/opus-5-6/overview`, `/docs/en/build-with-claude/structured-outputs/raw-json-schema`, `/docs/en/manage-claude/authentication` (browser/CORS section), and the API errors page. Use what the docs say for the request body; do not guess parameter names. Model: `claude-opus-5-6`. Plain `fetch` to `https://api.anthropic.com/v1/messages` with headers `x-api-key`, `anthropic-version`, `content-type`, `anthropic-dangerous-direct-browser-access: true`. No SDK. Use structured outputs (JSON schema) for the response. Prompt caching is skipped on purpose (one short call per game); say so in a one-line comment.

```ts
export type CoachErrorKind = 'no-key' | 'offline' | 'bad-key' | 'no-credit' | 'rate-limit' | 'refused' | 'bad-response' | 'server'
export class CoachError extends Error { constructor(public kind: CoachErrorKind, message?: string) }
export const COACH_ERROR_TEXT: Record<CoachErrorKind, string>
//   no-key: "Kunci AI belum dimasukkan. Masukkan di Pengaturan."
//   offline: "Tidak ada sambungan internet."
//   bad-key: "Kunci AI ditolak. Periksa lagi kuncinya di Pengaturan."
//   no-credit: "Saldo AI habis. Isi saldo di akun Anthropic Anda."
//   rate-limit: "AI sedang sibuk. Coba lagi sebentar lagi."
//   refused: "AI tidak memberi penjelasan untuk permainan ini."
//   bad-response: "Jawaban AI tidak bisa dibaca. Coba lagi."
//   server: "Layanan AI sedang bermasalah. Coba lagi nanti."

export interface GameExplanation { moves: { ply: number; text: string }[]; lessons: string[] }

export function pliesToExplain(game: GameRecord, review: Review): number[]
//   the player's moves graded inaccuracy/mistake/blunder, plus up to 3 of the player's 'best' moves
//   with the largest |whiteWinPctAfter - 50| swing in the player's favour… keep it simple:
//   the 3 'best' moves whose position was closest to equal (|whiteWinPctBefore - 50| smallest). Sorted ascending.
export function buildGameRequest(game: GameRecord, review: Review): object      // the full JSON body
export function buildMoveRequest(game: GameRecord, review: Review, ply: number): object
export function parseGameResponse(body: unknown, expectedPlies: number[]): GameExplanation
//   throws CoachError('refused') on a refusal stop reason; CoachError('bad-response') when the text is not JSON,
//   lessons is not exactly 3 non-empty strings, or any move's ply is not in expectedPlies or text is empty.
//   Missing plies are allowed (they fall back to the automatic note).
export function parseMoveResponse(body: unknown): string
export async function explainGame(apiKey: string, game: GameRecord, review: Review, fetchImpl?: typeof fetch): Promise<GameExplanation>
export async function explainMove(apiKey: string, game: GameRecord, review: Review, ply: number, fetchImpl?: typeof fetch): Promise<string>
export async function testKey(apiKey: string, fetchImpl?: typeof fetch): Promise<void>   // smallest possible request; throws CoachError
```

Error mapping: empty key → `no-key` (no request sent); `fetch` rejects (TypeError) → `offline`; 401/403 → `bad-key`; 429 → `rate-limit`; 400 whose error message mentions credit balance/billing → `no-credit` (check the errors doc for the exact shape); 5xx/529 → `server`; other non-2xx → `server`.

Prompt content (system, Indonesian output required): you are a patient chess coach for an adult club-level learner; explain **only** from the engine data given (grades, win-chance loss, best move, engine lines); never invent tactics or evaluations not supported by those lines; 2–3 everyday Indonesian sentences per move; write pieces with figurines (♔♕♖♗♘) and squares like "g5"; say what the played move allowed and why the better move is better; lessons are 3 short, general, actionable takeaways from this game. User message: player colour, level, result, the full SAN move list, then for each ply in `pliesToExplain`: move number, SAN, grade label, loss, best move SAN, `bestLine`, `playedLine`.

- [ ] Tests first (`coach.test.ts`) with a fake `fetch`: request has the four headers, the model, and the listed plies in the user text; `pliesToExplain` picks the right plies and only the player's colour; success path returns parsed explanation; each error mapping; refusal; malformed JSON; wrong lessons count; unexpected ply; `no-key` sends no request; `explainMove` returns text; `testKey` resolves on 200 and throws `bad-key` on 401.
- [ ] Verify: `npx vitest run src/coach` and `npx tsc -b`.

### Task 7: Board, play flow, app shell

**Files:** `src/ui/Board.tsx`, `PromotionPicker.tsx`, `MoveList.tsx`, `figurine.ts` (re-export `toFigurine` from `../review/classify`), `HomeScreen.tsx`, `NewGameScreen.tsx`, `PlayScreen.tsx`, `styles.css`, `src/App.tsx`. Imports from Tasks 2–6 by the signatures above (they are being written in parallel; trust the contracts). `ReviewScreen` and `SettingsScreen` are written by Task 8 — import them from `./ui/ReviewScreen` and `./ui/SettingsScreen` with the props below; if the files are missing when you type-check, create nothing for them: Task 8 owns them.

```ts
// Board.tsx — thin wrapper over chessground (create once in useEffect, then api.set on prop change; destroy on unmount)
export interface BoardProps {
  fen: string
  orientation: Color
  turn: Color
  dests?: Map<string, string[]>        // omitted → view only
  movableColor?: Color                  // who may move (the player)
  lastMove?: [string, string] | null
  check?: boolean
  arrow?: { from: string; to: string } | null      // drawn in blue
  badMove?: [string, string] | null                 // squares tinted red (review)
  onMove?: (from: string, to: string) => void
}
// MoveList.tsx
export interface MoveListProps { sans: string[]; current?: number; grades?: (Grade | undefined)[]; onSelect?: (ply: number) => void }
// screens
HomeScreen:     { current: GameRecord | null; games: GameRecord[]; onNew(): void; onContinue(): void; onOpen(id: string): void; onSettings(): void }
NewGameScreen:  { settings: Settings; onStart(level: Level, color: Color | 'random'): void; onBack(): void }
PlayScreen:     { game: GameRecord; engine: Engine; onChange(g: GameRecord): void; onReview(): void; onHome(): void }
ReviewScreen:   { game: GameRecord; engine: Engine; apiKey: string; onUpdate(g: GameRecord): void; onHome(): void; onSettings(): void }   // Task 8
SettingsScreen: { settings: Settings; onSave(s: Settings): void; onBack(): void }                                                        // Task 8
```

Behaviour:
- `App.tsx`: `screen: 'home' | 'new' | 'play' | 'review' | 'settings'`; loads settings/current/games from storage on mount; one `Engine` from `createEngine()` kept in a ref and disposed on unmount; `onChange` saves `saveCurrent(g)` while in progress and, when `g.result` is set, `saveGame(g)` + `saveCurrent(null)`; `onUpdate` → `saveGame`. Each screen root has `data-testid="screen-<name>"`.
- Home: "Main baru" (`btn-new-game`), "Lanjutkan permainan" (`btn-continue`, only when `current`), list of finished games (date, "Tingkat N", result as "Menang"/"Kalah"/"Remis" from the player's side, accuracy if reviewed) each opening the review, "Pengaturan" (`btn-settings`). Empty state: "Belum ada permainan. Tekan Main baru untuk mulai."
- New game: level 1–8 picker (`level-<n>`) with one-line hints (1 "Pemula" … 8 "Sangat kuat"), colour Putih/Hitam/Acak (`color-w|b|random`), "Mulai" (`btn-start`). Saves choice to settings.
- Play: board oriented to the player; when it is the computer's turn show "sedang berpikir…" and call `engine.bestMove(fenOf(moves), level)` then `applyMove`; guard against stale replies (game changed/undo/unmount) by comparing the move count captured before the call; promotion → `PromotionPicker` (♕♖♗♘) before applying; "Batalkan langkah" (`btn-undo`, disabled when the player has not moved or the computer is thinking); "Menyerah" (`btn-resign`, asks "Yakin menyerah?" with an in-page confirm, not `window.confirm`); result banner (`game-result`) with reason in plain Indonesian (e.g. "Skakmat. Anda menang.", "Anda menyerah.", "Remis karena posisi berulang tiga kali.") and "Ulas permainan ini" (`btn-review`) + "Kembali ke beranda". Engine failure → message "Mesin catur gagal dimuat." with "Muat ulang" button (`location.reload()`); the game stays saved.
- Board CSS: import `chessground/assets/chessground.base.css` and `chessground.cburnett.css` (not the brown theme). Board squares: `cg-board { background-color:#f3f3dc; background-image: conic-gradient(#86a666 25%, #f3f3dc 0 50%, #86a666 0 75%, #f3f3dc 0); background-size:25% 25%; }`. App theme from the mockup: page `#1f2733`, panels `#2a3442`, text `#e9eef4`, muted `#9aa8b8`, primary button `#4f8fd9`; grade colours best `#3fb97a`, good `#7fbf6a`, inaccuracy `#e2b93b`, mistake `#e98a3a`, blunder `#e0524c`. Board is square, `width: min(100vw - 24px, 70vh, 560px)`. Buttons min-height 44px; visible focus rings; `aria-label` on icon-only buttons; `aria-live="polite"` on the thinking/result line.
- Move list shows figurine SAN in numbered pairs; current ply highlighted and scrolled into view.

- [ ] Unit test (`src/ui/MoveList.test.tsx`): renders pairs with figurines, marks `current`, calls `onSelect` with the ply.
- [ ] Verify: `npx vitest run src/ui/MoveList.test.tsx`; `npx tsc -b` (errors only about Task 8's two missing files are acceptable — list them).

### Task 8: Review and settings screens

**Files:** `src/ui/ReviewScreen.tsx`, `EvalBar.tsx`, `EvalGraph.tsx`, `CoachCard.tsx`, `SettingsScreen.tsx`, `review.css`. Uses `Board` and `MoveList` from Task 7 by the props above (being written in parallel), plus `runReview`, `explainGame`, `explainMove`, `testKey`, `COACH_ERROR_TEXT`, `CoachError`, `toFigurine`, `GRADE_LABEL`.

ReviewScreen behaviour:
1. On open, if `game.review` is missing: show a progress bar (`review-progress`, "Memeriksa langkah 12 dari 41…") while `runReview(engine, game, onProgress)` runs; then `onUpdate({ ...game, review })`. If it throws: "Mesin catur gagal dimuat." + "Muat ulang".
2. Right after a **new** review is created and `apiKey` is set, call `explainGame` once; merge `ai` texts by ply and `lessons` into the review; `onUpdate`. While waiting show "Pelatih sedang menulis penjelasan…" in the coach card. On `CoachError` show `COACH_ERROR_TEXT[kind]` (`ai-error`) and a "Coba lagi" button (`btn-ai-retry`). The engine part stays fully usable throughout.
3. If a review exists without `lessons`: no automatic call (avoids repeat charges). With a key show "Minta penjelasan AI" (`btn-ai-retry`, same action); without a key show "Masukkan kunci AI di Pengaturan untuk penjelasan pelatih." with a button to settings.
4. Cursor `ply` from -1 (start position) to N-1; starts at the player's first inaccuracy-or-worse, else 0. "Sebelumnya" (`btn-prev`) / "Berikutnya" (`btn-next`), ArrowLeft/ArrowRight keys, clicking the move list or the graph.
5. Board shows `fenAfter` of the current move (start FEN at -1), `lastMove` = the move, `badMove` = the move's squares when grade is inaccuracy/mistake/blunder, `arrow` = `bestUci` when it differs from the played move, orientation = player's colour, view only.
6. `EvalBar` (`{ whitePct: number; orientation: Color }`): vertical bar, white share from the bottom when orientation is 'w' (from the top when 'b'), with `role="img"` and `aria-label` "Putih unggul 63%" / "Hitam unggul 61%" / "Seimbang".
7. Summary (`review-summary`): result line, "Ketepatan langkah Anda: 71%" (`accuracy`), grade chips with counts for the player.
8. `EvalGraph` (`{ points: number[]; current: number; marks: { index: number; grade: Grade }[]; onSelect(i: number): void }`, `eval-graph`): inline SVG polyline of White's win% per position (N+1 points, top = White), dashed 50% line, dots on the player's mistakes/blunders, vertical marker at the cursor, click → nearest index. Caption "Siapa yang unggul sepanjang permainan (atas = Putih)".
9. `CoachCard` (`coach-card`): grade dot + "Langkah 8: ♘g5 · Blunder" (grade always as text); body = `ai` text if present else `note`; "Lebih baik: ♗e3" line when `bestSan` differs from the played move; for a move without `ai`, a "Jelaskan langkah ini" button (`btn-explain-move`, only with a key) calling `explainMove`, storing the text via `onUpdate`; footer "Penjelasan ditulis AI · nilai langkah dihitung mesin catur" only when showing AI text. At ply -1: "Posisi awal. Tekan Berikutnya untuk mulai."
10. Lessons (`lessons`): "Tiga pelajaran dari permainan ini" list when present.
11. Layout per mockup: ≥ 900px wide → board left, panel right; below → stacked (board, coach card, prev/next, move strip, summary, graph, lessons).
- Guard every async continuation against unmount and against the game id changing.

SettingsScreen: password-type input (`input-api-key`) with show/hide toggle; "Simpan" (`btn-save-key`); "Uji kunci" (`btn-test-key`) → `testKey`, shows "Kunci berfungsi." or the mapped error; "Hapus kunci" (`btn-clear-key`). Help text, verbatim: "Kunci ini hanya disimpan di perangkat ini dan hanya dikirim ke Anthropic, pembuat AI-nya. Siapa pun yang bisa membuka browser di perangkat ini bisa memakainya, jadi sebaiknya pasang batas belanja bulanan di akun Anthropic Anda." and "Tanpa kunci, ulasan tetap berjalan: nilai langkah, panah, dan grafik tetap muncul, hanya tanpa penjelasan dari pelatih AI." and "Riwayat permainan tersimpan di perangkat ini saja. Kalau data browser dihapus, riwayat ikut hilang." Never log or render the key in plain text unless the user presses show.

- [ ] Unit tests: `EvalGraph.test.tsx` (N+1 points rendered, click calls `onSelect`), `CoachCard.test.tsx` (AI text vs note, "Lebih baik" line hidden when played move is best, footer only with AI).
- [ ] Verify: `npx vitest run src/ui`; `npx tsc -b`.

### Task 9: End-to-end test, integration, build

**Files:** `e2e/helpers.ts`, `e2e/play-review.spec.ts`, plus minimal fixes anywhere needed to make the app actually work together (report each fix).

- [ ] `helpers.ts`: `clickSquare(page, square, orientation)` computing coordinates from the `cg-board` bounding box; `playMove(page, from, to)`; `mockClaude(page, mode: 'ok' | 'fail')` using `page.route('https://api.anthropic.com/**', …)` — `'ok'` reads the request, extracts the plies listed in the prompt, and answers with a valid structured response in the exact shape `parseGameResponse` expects; `'fail'` answers 401.
- [ ] Spec 1 (AI ok): set a fake key in Settings; new game level 1 as White; play 4 legal opening moves (wait for the computer's reply each time by watching the move list count); resign and confirm; result banner visible; open review; progress appears then disappears; every move in the list has a grade dot; `accuracy`, `eval-graph`, `coach-card` visible; mocked lessons visible; prev/next changes the coach card heading; reload the page → home lists the game → opening it shows the review instantly without a second Claude request (count routed requests).
- [ ] Spec 2 (AI fails): same flow with `'fail'` → `ai-error` shows the bad-key text, grades and graph still visible, `btn-ai-retry` present.
- [ ] Spec 3 (resume): start a game, play one move, reload → "Lanjutkan permainan" restores the position (move list count preserved).
- [ ] Run and fix until green: `npx vitest run`, `npx tsc -b`, `npm run lint`, `npm run build`, `npx playwright install chromium` (if needed), `npx playwright test`. Report the real output of each.

---

## Self-review notes

- Spec coverage: screens (Tasks 7–8), levels (Task 4), grading rules (Task 3), AI explanation and errors (Tasks 6, 8), storage and limits (Task 5), failure table (Tasks 5, 7, 8), tests (all + Task 9), PWA/offline (Task 1), acceptance items 1–7 (Task 9 + manual check by coordinator).
- Not automated (manual by coordinator/owner): a real Claude call with the owner's key; installing on a real phone.
