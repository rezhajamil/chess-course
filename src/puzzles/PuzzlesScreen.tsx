import { useEffect, useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { destsOf, isPromotion, playUci } from '../training/position'
import type { TrainingProgress } from '../training/progress'
import type { Color } from '../types'
import { Board } from '../ui/Board'
import { toFigurine } from '../ui/figurine'
import { PromotionPicker } from '../ui/PromotionPicker'
import { BANDS, THEMES, bandOf, isRight, pick, record, type Puzzle, type ThemeKey } from './puzzle'

export interface PuzzlesScreenProps {
  progress: TrainingProgress['puzzles']
  onProgress(next: TrainingProgress['puzzles']): void
  onBack(): void
}

type Group = ThemeKey | 'all'

const COLOR_NAME = { w: 'Putih', b: 'Hitam' }
const MIXED = { key: 'all', label: 'Campuran', text: 'Semua pola dicampur. Polanya baru diberi tahu setelah Anda menjawab.' } as const
const GROUPS = [...THEMES, MIXED]
const CREDIT = 'Teka-teki dari kumpulan gratis Lichess (lichess.org).'

export function PuzzlesScreen({ progress, onProgress, onBack }: PuzzlesScreenProps) {
  const [all, setAll] = useState<Puzzle[] | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [band, setBand] = useState(0)
  const [group, setGroup] = useState<Group | null>(null) // null = the list
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null) // null inside a group = nothing left
  const [attempt, setAttempt] = useState(0)
  // "Main lagi dari awal": the ids served in this replay; while set it stands in for the saved progress.
  const [round, setRound] = useState<Record<string, true> | null>(null)

  useEffect(() => {
    let gone = false
    import('./data.json')
      .then((m) => {
        if (!gone) setAll(m.default as Puzzle[])
      })
      .catch(() => {
        if (!gone) setLoadFailed(true)
      })
    return () => {
      gone = true
    }
  }, [])

  const counts = useMemo(() => {
    const c: Record<string, { done: number; total: number }> = {}
    for (const p of all ?? []) {
      if (bandOf(p.rating) !== band) continue
      for (const key of [p.theme, 'all']) {
        const entry = (c[key] ??= { done: 0, total: 0 })
        entry.total++
        if (Object.hasOwn(progress, p.id)) entry.done++
      }
    }
    return c
  }, [all, band, progress])

  if (!all || group === null) {
    return (
      <main className="screen" data-testid="screen-puzzles">
        <header className="topbar">
          <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Latihan</button>
          <h1>Teka-teki taktik</h1>
        </header>
        {loadFailed ? (
          <div className="box" role="alert" data-testid="puzzles-error">
            <p className="ttl">Teka-teki gagal dimuat.</p>
            <p className="mute small">Periksa sambungan internet Anda, lalu coba lagi.</p>
            <button type="button" className="btn primary" data-testid="btn-reload" onClick={() => location.reload()}>
              Muat ulang
            </button>
          </div>
        ) : !all ? (
          <p role="status" aria-live="polite" data-testid="puzzles-loading">Memuat teka-teki…</p>
        ) : (
          <>
            <h2>Tingkat kesulitan</h2>
            <div className="choices">
              {BANDS.map((b, i) => (
                <button
                  key={b.label}
                  type="button"
                  className="btn choice"
                  data-testid={`band-${i}`}
                  aria-pressed={band === i}
                  onClick={() => setBand(i)}
                >
                  {b.label}
                </button>
              ))}
            </div>
            <h2>Pilih pola yang ingin dilatih</h2>
            <ul className="games">
              {GROUPS.map((g) => (
                <li key={g.key}>
                  <button
                    type="button"
                    className="btn game"
                    data-testid={`theme-${g.key}`}
                    onClick={() => {
                      setRound(null)
                      setPuzzle(pick(all, g.key, band, progress))
                      setGroup(g.key)
                    }}
                  >
                    <span>
                      <b>{g.label}</b>
                      <br />
                      {g.text}
                    </span>
                    <span className="mute">{counts[g.key]?.done ?? 0} dari {counts[g.key]?.total ?? 0} selesai</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mute small">{CREDIT}</p>
          </>
        )}
      </main>
    )
  }

  const serve = (done: Record<string, unknown>) => {
    setPuzzle(pick(all, group, band, done))
    setAttempt(0)
  }

  return (
    <main className="screen wide" data-testid="screen-puzzles" data-puzzle-id={puzzle?.id}>
      <header className="topbar">
        <button type="button" className="btn" data-testid="btn-back" onClick={() => setGroup(null)}>‹ Daftar</button>
        <h1>{GROUPS.find((g) => g.key === group)!.label} · {BANDS[band].label}</h1>
      </header>

      {puzzle ? (
        <Solve
          key={`${puzzle.id}:${attempt}`}
          puzzle={puzzle}
          mixed={group === 'all'}
          onSolved={(clean) => {
            onProgress(record(progress, puzzle.id, clean))
            if (round) setRound({ ...round, [puzzle.id]: true })
          }}
          // the current id is left out by hand too, in case the saved progress has not come back down yet
          onNext={() => serve({ ...(round ?? progress), [puzzle.id]: true })}
          onRetry={() => setAttempt(attempt + 1)}
        />
      ) : (
        <div className="box result">
          <p className="ttl" data-testid="puzzle-finished" role="status" aria-live="polite">
            Semua teka-teki di kelompok ini sudah selesai.
          </p>
          <p className="mute small">Catatan teka-teki yang sudah selesai tidak akan dihapus.</p>
          <div className="btn-row">
            <button
              type="button"
              className="btn primary"
              data-testid="btn-again"
              onClick={() => {
                setRound({})
                serve({})
              }}
            >
              Main lagi dari awal
            </button>
          </div>
        </div>
      )}

      <p className="mute small">{CREDIT}</p>
    </main>
  )
}

interface SolveProps {
  puzzle: Puzzle
  mixed: boolean
  onSolved(clean: boolean): void
  onNext(): void
  onRetry(): void
}

/** One attempt at one puzzle. The parent gives it a new `key` per puzzle and per retry, so all state and timers start over. */
function Solve({ puzzle, mixed, onSolved, onNext, onRetry }: SolveProps) {
  const moves = useMemo(() => puzzle.moves.split(' '), [puzzle.moves])
  const [played, setPlayed] = useState<string[]>([]) // a prefix of `moves`, or one that ends in another checkmate
  const [clean, setClean] = useState(true)
  const [wrong, setWrong] = useState(0) // wrong tries on the current move; a new number each time so the board redraws
  const [answer, setAnswer] = useState(false)
  const [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null)

  const chess = useMemo(() => {
    const c = new Chess(puzzle.fen)
    for (const uci of played) playUci(c, uci)
    return c
  }, [puzzle.fen, played])

  const player: Color = puzzle.fen.split(' ')[1] === 'w' ? 'b' : 'w' // the opponent moves first
  const solved = played.length === moves.length || chess.isCheckmate()
  const opponentToMove = !solved && played.length % 2 === 0
  const playerToMove = !solved && !opponentToMove
  const expected = moves[played.length]
  const last = played.at(-1)

  // The opponent's setup move and replies play themselves after a short pause.
  useEffect(() => {
    if (!opponentToMove) return
    const timer = setTimeout(() => setPlayed((p) => [...p, moves[p.length]]), played.length === 0 ? 500 : 400)
    return () => clearTimeout(timer)
  }, [opponentToMove, played.length, moves])

  const play = (uci: string) => {
    setPromotion(null)
    if (!isRight(chess, uci, expected)) {
      setClean(false)
      setWrong((n) => n + 1)
      return
    }
    const after = new Chess(chess.fen())
    playUci(after, uci)
    setPlayed([...played, uci])
    setWrong(0)
    setAnswer(false)
    if (played.length + 1 === moves.length || after.isCheckmate()) onSolved(clean)
  }
  const onMove = (from: string, to: string) => {
    if (isPromotion(chess, from, to)) setPromotion({ from, to })
    else play(from + to)
  }

  const showAnswer = answer && playerToMove
  const theme = THEMES.find((t) => t.key === puzzle.theme)

  return (
    <div className="split">
      <div className="board-col">
        <div className="who">
          <span>Lawan ({COLOR_NAME[player === 'w' ? 'b' : 'w']})</span>
        </div>
        <div className="board-holder">
          <Board
            fen={chess.fen()}
            orientation={player}
            turn={chess.turn()}
            dests={playerToMove && !promotion ? destsOf(chess) : undefined}
            movableColor={player}
            lastMove={last ? [last.slice(0, 2), last.slice(2, 4)] : null}
            check={chess.isCheck()}
            arrow={showAnswer ? { from: expected.slice(0, 2), to: expected.slice(2, 4) } : null}
            onMove={onMove}
          />
          {promotion && playerToMove && (
            <PromotionPicker
              onPick={(piece) => play(promotion.from + promotion.to + piece)}
              onCancel={() => setPromotion(null)}
            />
          )}
        </div>
        <div className="who">
          <span>Anda ({COLOR_NAME[player]})</span>
        </div>
      </div>

      <div className="play-side">
        {solved ? (
          <div className="box result">
            <p className="ttl" data-testid="puzzle-solved" role="status" aria-live="polite">
              Benar!{mixed && theme && ` Pola teka-teki ini: ${theme.label}.`}
            </p>
            {mixed && theme && <p className="mute small">{theme.text}</p>}
            <div className="btn-row">
              <button type="button" className="btn primary" data-testid="btn-next" onClick={onNext}>
                Teka-teki berikutnya
              </button>
              <button type="button" className="btn" data-testid="btn-retry" onClick={onRetry}>
                Ulangi teka-teki ini
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="box">
              <p className="ttl" data-testid="puzzle-prompt" role="status" aria-live="polite">
                {playerToMove
                  ? `Giliran Anda (${COLOR_NAME[player]}). Cari langkah terbaik.`
                  : played.length === 0
                    ? 'Lawan sedang melangkah…'
                    : 'Benar! Lawan membalas…'}
              </p>
              {showAnswer ? (
                <p data-testid="puzzle-answer" role="status" aria-live="polite">
                  Jawabannya {toFigurine(playUci(new Chess(chess.fen()), expected).san)}, ditunjukkan panah biru di papan.
                  Silakan mainkan langkah itu.
                </p>
              ) : (
                wrong > 0 && playerToMove && (
                  <p data-testid="puzzle-feedback" role="status" aria-live="polite">Belum tepat. Coba lagi.</p>
                )
              )}
            </div>
            <div className="btn-row">
              <button
                type="button"
                className="btn"
                data-testid="btn-answer"
                disabled={!playerToMove || answer}
                onClick={() => {
                  setClean(false)
                  setAnswer(true)
                }}
              >
                Lihat jawaban
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
