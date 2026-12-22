# Chess Course Tahap 2 + 3 Implementation Plan

**Goal:** four training modules (lessons, tactics puzzles, opening trainer, endgame drills) behind the
"Latihan" button, reusing the Tahap 1 board, engine and storage.

**Spec:** `docs/superpowers/specs/2026-12-22-chess-course-tahap-2-3-design.md`

**Already done (shared shell, do not change):**
- `src/training/progress.ts` — `TrainingProgress` (one slice per module), `loadProgress`, `saveProgress`.
- `src/training/position.ts` — `destsOf(chess)`, `isPromotion(chess, from, to)`, `playUci(chess, uci)`, `uciOf(move)`.
- `src/training/TrainingScreen.tsx` — the hub. `src/App.tsx` routes `puzzles | endgames | lessons | openings`
  and gives each screen `{ progress, onProgress(nextWholeSlice), onBack }` (endgames also gets `engine`).
- `src/ui/Board.tsx` — also takes `arrows?: [from, to][]` (blue) and `marks?: string[]` (yellow circles).
- Placeholder screens `src/<module>/<Module>Screen.tsx` with the final props. Replace the body, keep the props.
- `src/lessons/lesson.ts` (types), `src/lessons/content/ch1..ch5-*.ts` (empty chapters), `content/index.ts`.
- `src/puzzles/data.json` — 1423 Lichess puzzles `{ id, fen, moves, rating, theme }`, sorted by rating.
- `scripts/sf.mjs` — Stockfish for Node check scripts: `startEngine().analyse(fen, { depth, multipv })`
  → `[{ move, cp, mate, pv }]` from the side to move's view; `winPct({ cp, mate })`.
- `scripts/check-lessons.mjs <chapter files>` — checks lesson exercises with the engine.

## Rules for every task

Six agents work in this repo at the same time. To stay out of each other's way:

1. **Touch only your own files** (listed per task). Never edit `src/App.tsx`, `src/types.ts`, `src/training/*`,
   `src/ui/*`, `src/lessons/lesson.ts`, `src/lessons/content/index.ts`, `scripts/sf.mjs`, `scripts/check-lessons.mjs`,
   `package.json`, or another module's directory. If you believe a shared file needs a change, say so in your report.
2. **Do not** commit, start a dev server, run Playwright, write e2e specs, or install packages.
3. Commands (the shell has a hook that garbles some output, so use exactly these):
   - types: `./node_modules/.bin/tsc -b` — other agents' files may be half-written; only errors in your files are yours.
   - tests: `rtk proxy npx vitest run src/<your dir>`
   - lint: `./node_modules/.bin/oxlint src/<your dir>`
4. Read before writing: `src/types.ts`, `src/training/position.ts`, `src/training/progress.ts`, `src/ui/Board.tsx`,
   `src/ui/PlayScreen.tsx` (the layout and engine-reply pattern to copy), `src/ui/PromotionPicker.tsx`,
   `src/ui/figurine.ts`, `src/ui/styles.css` (reuse its classes), `src/ui/ReviewScreen.test.tsx` (how screens with a board are tested).
5. **Layout:** like PlayScreen: `<main className="screen wide" data-testid="screen-…">`, a `.topbar` with
   `<button className="btn" data-testid="btn-back">‹ …</button>` and an `<h1>`, then `.split` → `.board-col`
   (the `Board` inside `.board-holder`) + `.play-side` holding `.box` panels. List screens use `.screen` (narrow).
   Must work at 375px wide with no sideways scroll. Extra CSS goes in a file in your directory with a
   module prefix on every class (`pz-`, `eg-`, `ls-`, `op-`). Dark theme colours come from the CSS variables in styles.css.
6. **Wording (the owner is not technical):** all on-screen text in plain everyday Indonesian, formal "Anda".
   No jargon, no English, no abbreviations. Pieces: Raja, Menteri, Benteng, Gajah, Kuda, pion; "bidak" for any piece.
   Moves are shown with figurines via `toFigurine` (♘f3). Status messages get `role="status" aria-live="polite"`.
7. Promotions use `PromotionPicker`. A move the module rejects must not stay on the board (Board re-syncs to its props every render, so just don't change the position).
8. Small is good: no options, settings or abstractions beyond what is listed. A known limit gets a
   `// shortcut: <limit>, <when to upgrade>` comment.
9. **Report at the end:** files written, test counts and the exact command output line, check-script result,
   anything you could not verify, any deviation from this plan and why.

## Task A — Tactics puzzles (`src/puzzles/`)

Files: `puzzle.ts`, `puzzle.test.ts`, `PuzzlesScreen.tsx`, `PuzzlesScreen.test.tsx`, optional `puzzles.css`. Do not regenerate `data.json`.

Lichess format: `moves` is space-separated UCI. `moves[0]` is the **opponent's** move that sets the puzzle up;
the player then plays `moves[1]`, the opponent `moves[2]`, and so on. The player's colour is the side to move after `moves[0]`.

`puzzle.ts` (pure):
- `interface Puzzle { id: string; fen: string; moves: string; rating: number; theme: ThemeKey }`
- `THEMES: { key, label, text }[]` in this order with these labels: mateIn1 "Mat dalam 1 langkah", mateIn2 "Mat dalam 2 langkah",
  mateIn3 "Mat dalam 3 langkah", backRankMate "Mat baris belakang", smotheredMate "Mat tercekik", fork "Garpu", pin "Ikatan",
  skewer "Tusukan", discoveredAttack "Serangan terbuka", doubleCheck "Skak ganda", deflection "Pengalihan", attraction "Umpan",
  hangingPiece "Bidak tak terjaga", trappedPiece "Bidak terjebak", promotion "Promosi pion", sacrifice "Pengorbanan".
  `text` = one everyday sentence saying what the pattern is.
- `BANDS = [{ label: 'Mudah', min: 600, max: 1199 }, { label: 'Sedang', min: 1200, max: 1699 }, { label: 'Sulit', min: 1700, max: 2400 }]`, `bandOf(rating)`.
- `pick(all, theme | 'all', band, progress)` → the lowest-rated puzzle of that group not yet in `progress`, or null.
- `isRight(chessBeforeMove, uci, expectedUci)` → true when `uci === expectedUci` **or** the move is checkmate (Lichess accepts any mate).
- `record(progress, id, clean)` → new slice; `clean` → 'solved', else 'failed'; an existing 'solved' is never downgraded.

Screen:
- Load the data with `import('./data.json')` in an effect (it is ~200 KB); show "Memuat teka-teki…" meanwhile.
- List view: three difficulty buttons (`band-0|1|2`, `aria-pressed`), then one button per theme (`theme-<key>`) with label,
  `text`, and "x dari y selesai" for the chosen difficulty, plus "Campuran" (`theme-all`, all themes mixed).
- Solve view: show `fen`, after ~500 ms play `moves[0]`; board oriented to the player. Prompt (`puzzle-prompt`):
  "Giliran Anda (Putih). Cari langkah terbaik." Right move with more to come → the reply is played after ~400 ms.
  Wrong move → not applied, `puzzle-feedback` says "Belum tepat. Coba lagi." `btn-answer` "Lihat jawaban" draws the
  expected move as an arrow. A wrong try or a shown answer makes the puzzle not clean.
  Solved → `puzzle-solved` ("Benar!"; in Campuran also name the theme), progress recorded, `btn-next` "Teka-teki berikutnya",
  `btn-retry` "Ulangi teka-teki ini". Group finished → "Semua teka-teki di kelompok ini sudah selesai." with `btn-again`
  "Main lagi dari awal" (serves the group again without wiping progress).
- The solve view's `<main>` carries `data-puzzle-id`. Footer: "Teka-teki dari kumpulan gratis Lichess (lichess.org)."

Tests: every puzzle in data.json replays legally and has an even move count ≥ 2; `isRight` accepts another mate;
`record` never downgrades; `pick` skips done puzzles; a component test that solves one mate-in-1 puzzle.

## Task B — Endgame drills (`src/endgames/`)

Files: `drills.ts` (data, **only `import type`**), `drill.ts`, `drill.test.ts`, `EndgamesScreen.tsx`, `EndgamesScreen.test.tsx`,
optional `endgames.css`, and `scripts/check-endgames.mjs`.

`interface Drill { id: string; group: string; title: string; fen: string; goal: 'mate' | 'promote' | 'draw'; intro: string; hint: string; holdMoves?: number }`
The player is the side to move in `fen`. About 24 drills in five groups, easiest first:
1. "Mat dasar" (mate): two rooks ladder, queen, rook, two bishops, queen from a harder start.
2. "Akhir pion": win with the opposition, key squares, the square rule race, outside passed pawn, breakthrough (promote);
   defend king vs king+pawn, rook-pawn draw (draw).
3. "Akhir benteng": Lucena bridge (promote), Philidor defence (draw, `holdMoves`), rook behind the passed pawn, cutting off the king.
4. "Menteri lawan pion": queen vs pawn on the 7th (mate) and one drawn rook/bishop-pawn case as the defender if it validates.
5. "Gajah dan Kuda": wrong-coloured bishop with rook pawn (draw), opposite-coloured bishops (draw, `holdMoves`), one knight/bishop win.
Drop or replace any drill that does not validate. `intro` = 2–3 plain sentences on the idea; `hint` = the concrete first plan.

`drill.ts` (pure): `judge(drill, chess, player, playerMoves, promoted)` → `'playing' | 'success' | 'failed'` plus a reason text:
- mate: success when the computer is checkmated; failed on any draw or when the player is checkmated.
- promote: success once the player has promoted and, after the computer's reply, the promoted piece is still on the
  board and the game is not drawn (or the promotion itself is checkmate); failed on a draw, on being mated, or when the player has no pawn left without having promoted.
- draw: success when the game is drawn; with `holdMoves`, after that many player moves the screen asks
  `engine.analyse(fen, 14)` and succeeds when there is no mate against the player and the player is not worse than 150 centipawns; failed when the player is mated or that check fails.

Screen: list grouped by `group` (`drill-<id>` buttons with title, goal label "Skakmat" / "Jadikan pion Menteri" / "Tahan remis", ✓ when done).
Drill view: intro, board, the computer replies with `engine.bestMove(fen, 8)` using PlayScreen's stale-reply pattern and its
"Mesin catur gagal dimuat" box; `drill-status` (with `data-outcome`), `btn-hint` (reveals the hint text), `btn-restart` "Ulangi",
and after success `btn-next-drill` "Latihan berikutnya". Success records `{ [id]: true }`.

`scripts/check-endgames.mjs`: import `../src/endgames/drills.ts`; for every drill let the engine play both sides
(depth 16) from `fen` and require the goal to be reached with best play: mate/promote within 60 moves, draw = drawn by
rule or still within ±150 cp after `holdMoves` (or 40) moves. Print one line per drill; exit 1 on any failure. All drills must pass.

Tests: every FEN loads and has a legal move; `judge` cases for each goal; component test for one short mate drill with a fake engine.

## Task C — Lessons screen + chapter 1 (`src/lessons/`)

Files: `LessonsScreen.tsx`, `LessonsScreen.test.tsx`, `lessons.css`, `content.test.ts`, `content/ch1-pembukaan.ts`.

Screen:
- List view: each chapter (title, summary) with its lessons as buttons `lesson-<id>` (title, summary, ✓ when done). Skip chapters with no lessons.
- Lesson view: "Langkah 2 dari 6", the board when the step has a `fen` (with its `arrows` and `marks`), and a panel:
  - text step: `lesson-text`, `btn-continue` "Lanjut".
  - move step: the prompt; a wrong move is not applied and `lesson-feedback` shows the step's `hint`; after two wrong tries
    `btn-show` "Tunjukkan langkahnya" appears and draws the first accepted move as an arrow; the right move is applied,
    `explain` is shown, then `btn-continue`.
  - `btn-prev` "Kembali" (previous step), last step's button reads "Selesai": records `{ [lesson.id]: true }` and returns to the list.
  - The step container has `data-testid="lesson-step"`, `data-step` (0-based) and `data-kind`.
- Paragraphs: split `text` on blank lines into `<p>`s.

`content.test.ts` (covers **all** chapters via `CHAPTERS`, must pass while other chapters are still empty): unique chapter
and lesson ids; every `fen` loads in chess.js; every accepted move is legal in its `fen` and `accept` is non-empty;
arrows and marks are valid squares; every step text is ≤ 700 characters; every lesson has ≥ 5 steps and ≥ 2 move steps.

Content: chapter 1 per "Lesson content rules" below.

## Tasks D and E — Lesson content

- **Task D:** `content/ch2-taktik.ts` and `content/ch4-serangan.ts`.
- **Task E:** `content/ch3-strategi.ts` and `content/ch5-akhir.ts`.
Only those files (keep the existing `id`, `title`, `summary` of the chapter; fill `lessons`).

### Lesson content rules (Tasks C, D, E)

Lessons per chapter (ids are `<chapter id>-<slug>`):
- ch1 pembukaan: menguasai pusat · mengembangkan bidak · mengamankan Raja dengan rokade · kesalahan umum di pembukaan
  (Menteri keluar terlalu awal, satu bidak digerakkan berulang kali, mengejar pion sambil tertinggal perkembangan).
- ch2 taktik: garpu · ikatan · tusukan · serangan terbuka dan skak ganda · pengalihan dan umpan · mat baris belakang.
- ch3 strategi: kelemahan pion (ganda, terisolasi, terbelakang) · pion bebas · Gajah baik dan Gajah buruk ·
  pos kuat untuk Kuda · Benteng di lajur terbuka dan baris ketujuh · kapan bertukar bidak.
- ch4 serangan: Raja lawan tertahan di tengah · membuka lajur ke Raja yang sudah rokade · pengorbanan Gajah di h7 · pola mat yang wajib dikenal.
- ch5 akhir: Raja aktif · oposisi · aturan kotak · pion bebas jauh · Benteng di belakang pion bebas.

Each lesson:
- 5–8 steps. Step 1: a text step saying what the idea is and why it wins games. Last step: a text step headed
  "Ringkasan" with 2–3 takeaways. In between: explanation steps with a position (use `arrows`/`marks` to point at what
  the text talks about) and **at least 2 `move` steps**, easier first.
- Text ≤ 90 words per step, short sentences, everyday Indonesian, "Anda". Explain any chess term the first time it appears.
  Write moves as figurine + square (♘f3, ♗xh7+); pawn moves as the square (e4, exd5).
- Original wording. Do not copy from books or websites. Classic ideas and textbook positions are fine.
- **Never trust a FEN written from memory.** Print every position (`new Chess(fen).ascii()` in a throwaway Node script)
  and confirm that every claim the text makes about it is true: piece squares, what attacks what, whose move it is.
- `move` steps need a clear best answer. Run `node scripts/check-lessons.mjs <your files>`: **0 errors required**.
  For each WARN either add that move to `accept` (if it shows the same idea) or change the position. Any warning left must be justified in your report.
  For strategy topics where many moves are playable, build the exercise around a concrete point (a move that wins
  material, lands a piece on the key square with a tactical reason, etc.) so the engine agrees.
- `hint` nudges without giving the move ("Cari langkah yang menyerang dua bidak sekaligus."); `explain` says why the move works.
- Chapter files use **only `import type`** (Node loads them directly in the check script).
- `rtk proxy npx vitest run src/lessons` must pass with your chapters filled in.

## Task F — Opening trainer (`src/openings/`)

Files: `openings.ts` (data, **only `import type`**), `trainer.ts`, `trainer.test.ts`, `OpeningsScreen.tsx`, `OpeningsScreen.test.tsx`,
optional `openings.css`, and `scripts/check-openings.mjs`.

`interface Opening { id: string; name: string; side: Color; summary: string; plans: string[]; line: { san: string; idea: string }[] }`
- `side` is the colour the player learns. `line` is the main line from the start position, 16–24 plies, plain SAN.
  Every ply has an `idea`: one sentence (≤ 25 words) on what the move is for, for the opponent's moves too.
  `plans`: 2–3 sentences on what to aim for once the line ends. `name` in Indonesian where a usual name exists.
- 12–14 openings. As White: Italia, Spanyol (Ruy Lopez), Skotlandia, Gambit Menteri, Sistem London, Inggris.
  As Black: Sisilia Najdorf, Sisilia Naga, Prancis, Caro-Kann, Hindia Raja, Slavia, Nimzo-Hindia, Skandinavia.

`trainer.ts` (pure): position after n plies, expected move at ply n as UCI, whose turn it is (player or opponent),
`score(firstTryRight, playerMoves)` = rounded percent, `record(progress, id, { learned?, score? })` keeping the best score.

Screen: list (`opening-<id>`: name, "Anda bermain Putih/Hitam", summary, "Sudah dipelajari" and "Nilai uji terbaik: 80%").
Opening view: summary, `btn-learn` "Pelajari", `btn-test` "Uji hafalan".
- Pelajari: the opponent's moves play themselves (~500 ms) with their idea shown (`opening-idea`); on the player's turn the
  idea and an arrow for the move are shown and only that move is accepted (another move: `opening-feedback`
  "Di jalur ini langkahnya ♘f3."). At the end: `opening-done` with the `plans`; records `learned: true`.
- Uji: no arrow and no idea before the move. Wrong → "Belum tepat. Coba lagi."; second wrong on the same move → the arrow
  appears. After each right move its idea is shown. End: `opening-score` "Nilai Anda: 85%", best score recorded.
- Board oriented to `side`.

`scripts/check-openings.mjs`: import `../src/openings/openings.ts`; replay every line with chess.js; for every ply compare
the played move with the engine's best (depth 16) using `winPct`; fail any move that gives up more than 10 win%.
All lines must pass (change the line, not the threshold).

Tests: every line is legal SAN and 16–24 plies with a non-empty idea per ply; `score` and `record`; a component test walking the first moves of one opening in Pelajari.

## Task G — Integration (after A–F)

`tsc -b`, full vitest, oxlint, all three check scripts, then e2e specs per module (phone + laptop), build, and a manual pass in the browser.
