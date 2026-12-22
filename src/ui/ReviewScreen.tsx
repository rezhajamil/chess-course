import { useEffect, useRef, useState } from 'react'
import { GRADES, GRADE_LABEL, type Color, type Engine, type GameRecord } from '../types'
import { fenOf } from '../game/game'
import { runReview } from '../review/runReview'
import { COACH_ERROR_TEXT, CoachError, explainGame, explainMove } from '../coach/coach'
import { Board } from './Board'
import { MoveList } from './MoveList'
import { EvalBar } from './EvalBar'
import { EvalGraph } from './EvalGraph'
import { CoachCard } from './CoachCard'
import './review.css'

export interface ReviewScreenProps {
  game: GameRecord
  engine: Engine
  apiKey: string
  onUpdate(g: GameRecord): void
  onHome(): void
  onSettings(): void
}

const squares = (uci: string): [string, string] => [uci.slice(0, 2), uci.slice(2, 4)]
const isBad = (grade: string) => grade === 'inaccuracy' || grade === 'mistake' || grade === 'blunder'

/** Keyed by game id, so opening another game starts from a clean state and old replies are dropped as "unmounted". */
export function ReviewScreen(props: ReviewScreenProps) {
  return <ReviewBody key={props.game.id} {...props} />
}

function ReviewBody({ game, engine, apiKey, onUpdate, onHome, onSettings }: ReviewScreenProps) {
  const review = game.review
  const moves = review?.moves ?? []
  const total = game.moves.length + 1

  const [done, setDone] = useState(0)
  const [engineFailed, setEngineFailed] = useState(false)
  const [cursor, setCursor] = useState<number | null>(null) // null = not chosen yet, use the default below
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ text: string; whole: boolean; detail?: string } | null>(null)

  const latest = useRef({ game, onUpdate })
  const mounted = useRef(false)
  const started = useRef(false)
  const asking = useRef(false)

  useEffect(() => {
    latest.current = { game, onUpdate }
  })

  /** One AI request at a time. With `ply`: that move only; without: the whole game (moves + lessons). */
  const askCoach = (g: GameRecord, ply?: number) => {
    const r = g.review
    if (!apiKey || !r || asking.current) return
    asking.current = true
    setBusy(true)
    setError(null)
    const request: Promise<{ moves: { ply: number; text: string }[]; lessons?: string[] }> =
      ply === undefined
        ? explainGame(apiKey, g, r)
        : explainMove(apiKey, g, r, ply).then((text) => ({ moves: [{ ply, text }] }))
    request
      .then(
        (answer) => {
          // No "still on screen?" check: the reply is paid for, so it is saved even after the user left.
          // `latest` keeps the last game this screen saw; setState after unmount is a no-op.
          const base = latest.current.game
          const baseReview = base.review ?? r
          const text = new Map(answer.moves.map((m) => [m.ply, m.text]))
          latest.current.onUpdate({
            ...base,
            review: {
              ...baseReview,
              moves: baseReview.moves.map((m) => (text.has(m.ply) ? { ...m, ai: text.get(m.ply) } : m)),
              ...(answer.lessons && { lessons: answer.lessons }),
            },
          })
        },
        (e: unknown) => {
          const kind = e instanceof CoachError ? e.kind : 'server'
          const detail = e instanceof CoachError ? e.detail : String(e)
          setError({ text: COACH_ERROR_TEXT[kind], whole: ply === undefined, detail })
        },
      )
      .finally(() => {
        asking.current = false
        setBusy(false)
      })
  }

  useEffect(() => {
    mounted.current = true
    // `started` survives React StrictMode's double effect run, so the engine pass and the AI call happen once.
    if (!game.review && !started.current) {
      started.current = true
      runReview(engine, game, setDone).then(
        (fresh) => {
          if (!mounted.current) return
          const reviewed = { ...game, review: fresh }
          latest.current.onUpdate(reviewed)
          askCoach(reviewed) // the only automatic AI call: right after a new review, never on re-open
        },
        () => setEngineFailed(true),
      )
    }
    return () => {
      mounted.current = false
    }
    // Runs once per game: the component is keyed by game id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const firstBad = moves.find((m) => m.color === game.playerColor && isBad(m.grade))
  const ply = Math.min(cursor ?? firstBad?.ply ?? 0, moves.length - 1) // -1 = start position
  const move = ply >= 0 ? moves[ply] : null
  const go = (p: number) => setCursor(Math.max(-1, Math.min(moves.length - 1, p)))

  useEffect(() => {
    if (!review) return
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowLeft') go(ply - 1)
      if (e.key === 'ArrowRight') go(ply + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const fen = !review ? fenOf(game.moves) : move ? move.fenAfter : (moves[0]?.fenBefore ?? fenOf([]))
  const points = [moves[0]?.whiteWinPctBefore ?? 50, ...moves.map((m) => m.whiteWinPctAfter)]
  const colorName = game.playerColor === 'w' ? 'Putih' : 'Hitam'
  const outcome =
    game.result === null
      ? 'Belum selesai'
      : game.result === 'draw'
        ? 'Remis'
        : (game.result === 'white') === (game.playerColor === 'w')
          ? 'Menang'
          : 'Kalah'

  return (
    <main className="review" data-testid="screen-review">
      <header className="bar">
        <button type="button" className="btn rv-btn" data-testid="btn-home" onClick={onHome}>
          ◀ Kembali ke beranda
        </button>
        <h1>Ulasan permainan</h1>
      </header>

      <div className="layout">
        <div className="boardwrap">
          {review && <EvalBar whitePct={points[ply + 1] ?? 50} orientation={game.playerColor} />}
          <Board
            fen={fen}
            orientation={game.playerColor}
            turn={fen.split(' ')[1] as Color}
            lastMove={move && squares(move.uci)}
            check={!!move && /[+#]$/.test(move.san)}
            badMove={move && isBad(move.grade) ? squares(move.uci) : null}
            arrow={
              move?.bestUci && move.bestUci !== move.uci
                ? { from: move.bestUci.slice(0, 2), to: move.bestUci.slice(2, 4) }
                : null
            }
          />
        </div>

        <div className="side">
          {engineFailed ? (
            <div className="box" role="alert">
              <p className="ttl">Mesin catur gagal dimuat.</p>
              <div className="actions">
                <button type="button" className="btn primary rv-btn" onClick={() => location.reload()}>
                  Muat ulang
                </button>
              </div>
            </div>
          ) : !review ? (
            <div className="box" data-testid="review-progress">
              <p className="ttl" aria-live="polite">
                Memeriksa langkah {Math.min(done + 1, total)} dari {total}…
              </p>
              <progress max={total} value={done} aria-label="Kemajuan pemeriksaan" />
            </div>
          ) : (
            <>
              <section className="box summary" data-testid="review-summary">
                <h2 className="ttl">
                  Anda ({colorName}) lawan Komputer Tingkat {game.level} · {outcome}
                </h2>
                <p className="mute" data-testid="accuracy">
                  Ketepatan langkah Anda: {Math.round(review.accuracy[game.playerColor])}%
                </p>
                <ul className="chips" aria-label="Jumlah langkah Anda per nilai">
                  {GRADES.map((g) => (
                    <li key={g} className={`chip g-${g}`}>
                      {GRADE_LABEL[g]} {review.counts[game.playerColor][g]}
                    </li>
                  ))}
                </ul>
              </section>

              <div className="box graphbox">
                <EvalGraph
                  points={points}
                  current={ply + 1}
                  marks={moves
                    .filter((m) => m.color === game.playerColor && (m.grade === 'mistake' || m.grade === 'blunder'))
                    .map((m) => ({ index: m.ply + 1, grade: m.grade }))}
                  onSelect={(i) => go(i - 1)}
                />
              </div>

              <CoachCard
                move={move}
                hasKey={!!apiKey}
                hasLessons={!!review.lessons}
                busy={busy}
                error={error?.text}
                errorDetail={error?.detail}
                askFailed={error?.whole}
                onAsk={() => askCoach(game)}
                onExplain={() => askCoach(game, ply)}
                onSettings={onSettings}
              />

              <div className="box movesbox">
                <MoveList sans={moves.map((m) => m.san)} current={ply} grades={moves.map((m) => m.grade)} onSelect={go} />
              </div>

              <nav className="nav" aria-label="Pindah langkah">
                <button type="button" className="btn rv-btn" data-testid="btn-prev" disabled={ply <= -1} onClick={() => go(ply - 1)}>
                  ◀ Sebelumnya
                </button>
                <button
                  type="button"
                  className="btn primary rv-btn"
                  data-testid="btn-next"
                  disabled={ply >= moves.length - 1}
                  onClick={() => go(ply + 1)}
                >
                  Berikutnya ▶
                </button>
              </nav>

              {review.lessons && (
                <section className="box lessons" data-testid="lessons">
                  <h2 className="ttl">Tiga pelajaran dari permainan ini</h2>
                  <ol>
                    {review.lessons.map((lesson, i) => (
                      <li key={i}>{lesson}</li>
                    ))}
                  </ol>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  )
}
