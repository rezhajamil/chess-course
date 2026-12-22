import { Fragment, useEffect, useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { destsOf, isPromotion, playUci } from '../training/position'
import type { TrainingProgress } from '../training/progress'
import type { Color, Engine } from '../types'
import { Board } from '../ui/Board'
import { PromotionPicker } from '../ui/PromotionPicker'
import { GOAL_LABEL, holdDue, judge, judgeHold, type Verdict } from './drill'
import { DRILLS, type Drill } from './drills'

export interface EndgamesScreenProps {
  engine: Engine
  progress: TrainingProgress['endgames']
  onProgress(next: TrainingProgress['endgames']): void
  onBack(): void
}

const COLOR_NAME = { w: 'Putih', b: 'Hitam' }
const GROUPS = [...new Set(DRILLS.map((d) => d.group))]

export function EndgamesScreen({ engine, progress, onProgress, onBack }: EndgamesScreenProps) {
  // `attempt` only exists to remount the drill view: a fresh mount is a clean restart
  const [open, setOpen] = useState<{ id: string; attempt: number } | null>(null)
  const drill = DRILLS.find((d) => d.id === open?.id)

  if (open && drill) {
    const next = DRILLS[DRILLS.indexOf(drill) + 1]
    return (
      <DrillView
        key={`${open.id} ${open.attempt}`}
        drill={drill}
        engine={engine}
        onSuccess={() => {
          if (!progress[drill.id]) onProgress({ ...progress, [drill.id]: true })
        }}
        onRestart={() => setOpen({ id: open.id, attempt: open.attempt + 1 })}
        onNext={next ? () => setOpen({ id: next.id, attempt: 0 }) : null}
        onBack={() => setOpen(null)}
      />
    )
  }

  return (
    <main className="screen" data-testid="screen-endgames">
      <header className="topbar">
        <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Latihan</button>
        <h1>Latihan akhir permainan</h1>
      </header>
      <p className="mute">
        Pilih satu posisi, lalu mainkan melawan komputer yang bermain sekuat-kuatnya. Setiap posisi punya penjelasan dan petunjuk.
      </p>
      {GROUPS.map((group) => (
        <Fragment key={group}>
          <h2>{group}</h2>
          <ul className="games">
            {DRILLS.filter((d) => d.group === group).map((d) => (
              <li key={d.id}>
                <button type="button" className="btn game" data-testid={`drill-${d.id}`} onClick={() => setOpen({ id: d.id, attempt: 0 })}>
                  <span>
                    <b>{d.title}</b>
                    <br />
                    Sasaran: {GOAL_LABEL[d.goal]}
                  </span>
                  {progress[d.id] && <span className="mute">✓ Selesai</span>}
                </button>
              </li>
            ))}
          </ul>
        </Fragment>
      ))}
    </main>
  )
}

interface DrillViewProps {
  drill: Drill
  engine: Engine
  onSuccess(): void
  onRestart(): void
  onNext: (() => void) | null
  onBack(): void
}

function DrillView({ drill, engine, onSuccess, onRestart, onNext, onBack }: DrillViewProps) {
  const [moves, setMoves] = useState<string[]>([]) // UCI, from drill.fen; the player moves first
  const [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null)
  const [engineFailed, setEngineFailed] = useState(false)
  const [hintShown, setHintShown] = useState(false)
  const [held, setHeld] = useState<Verdict | null>(null) // the engine's verdict at the end of a "hold" drill

  // Replayed from the start so chess.js can see a threefold repetition.
  const chess = useMemo(() => {
    const c = new Chess(drill.fen)
    for (const uci of moves) playUci(c, uci)
    return c
  }, [drill.fen, moves])
  const fen = chess.fen()
  const player = drill.fen.split(' ')[1] as Color
  const playerToMove = chess.turn() === player
  const playerMoves = Math.ceil(moves.length / 2)
  const lastMine = moves[moves.length - (playerToMove ? 2 : 1)]
  const promoted = lastMine?.[4] ? lastMine.slice(2, 4) : null
  const { outcome, reason } = held ?? judge(drill, chess, player, playerMoves, promoted)
  const playing = outcome === 'playing'
  const judging = holdDue(drill, playerMoves)
  const waiting = playing && !playerToMove && !engineFailed

  // The computer's move, or its verdict once a "hold" drill has run its course. An answer only counts for
  // the position it was asked for: a restart (remount) or leaving the screen marks it stale.
  useEffect(() => {
    if (!waiting) return
    let stale = false
    const answer = judging
      ? engine.analyse(fen, 14).then((a) => {
          if (!stale) setHeld(judgeHold(drill, player, a))
        })
      : engine.bestMove(fen, 8).then((uci) => {
          playUci(new Chess(fen), uci) // throws on an illegal move, so a broken engine shows the error box instead of crashing the replay
          if (!stale) setMoves((m) => [...m, uci])
        })
    answer.catch(() => {
      if (!stale) setEngineFailed(true)
    })
    return () => {
      stale = true
    }
  }, [waiting, judging, fen, engine, drill, player])

  useEffect(() => {
    if (outcome === 'success') onSuccess()
  }, [outcome, onSuccess])

  const play = (uci: string) => {
    setPromotion(null)
    setMoves([...moves, uci])
  }
  const onMove = (from: string, to: string) => {
    if (isPromotion(chess, from, to)) setPromotion({ from, to })
    else play(from + to)
  }

  const last = moves.at(-1)
  const status =
    outcome === 'success' ? `Berhasil! ${reason}`
    : outcome === 'failed' ? `Belum berhasil. ${reason}`
    : engineFailed ? 'Komputer tidak bisa menjawab.'
    : !playerToMove ? (judging ? 'Komputer sedang menilai posisi akhir…' : 'Komputer sedang berpikir…')
    : drill.goal === 'mate' ? 'Giliran Anda. Skakmat Raja lawan.'
    : drill.goal === 'promote' ? 'Giliran Anda. Bawa pion Anda sampai ke baris terakhir.'
    : drill.holdMoves ? `Giliran Anda. Tahan posisi ini ${drill.holdMoves - playerMoves} langkah lagi.`
    : 'Giliran Anda. Tahan sampai permainan remis.'

  return (
    <main className="screen wide" data-testid="screen-endgames" data-drill-id={drill.id} data-fen={fen}>
      <header className="topbar">
        <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Daftar latihan</button>
        <h1>{drill.title}</h1>
      </header>

      <div className="box">
        <p className="ttl">Sasaran: {GOAL_LABEL[drill.goal]}</p>
        <p data-testid="drill-intro">{drill.intro}</p>
      </div>

      <div className="split">
        <div className="board-col">
          <div className="who">
            <span>Komputer ({COLOR_NAME[player === 'w' ? 'b' : 'w']})</span>
            <span className="mute">{waiting && <span data-testid="thinking">sedang berpikir…</span>}</span>
          </div>
          <div className="board-holder">
            <Board
              fen={fen}
              orientation={player}
              turn={chess.turn()}
              dests={playing && playerToMove && !promotion ? destsOf(chess) : undefined}
              movableColor={player}
              lastMove={last ? [last.slice(0, 2), last.slice(2, 4)] : null}
              check={chess.inCheck()}
              onMove={onMove}
            />
            {promotion && playing && playerToMove && (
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
          <div className="box result">
            <p className="ttl" data-testid="drill-status" data-outcome={outcome} role="status" aria-live="polite">{status}</p>
            <div className="btn-row">
              <button type="button" className={`btn${outcome === 'failed' ? ' primary' : ''}`} data-testid="btn-restart" onClick={onRestart}>
                Ulangi
              </button>
              {outcome === 'success' && onNext && (
                <button type="button" className="btn primary" data-testid="btn-next-drill" onClick={onNext}>
                  Latihan berikutnya
                </button>
              )}
            </div>
          </div>

          {engineFailed && playing && (
            <div className="box" role="alert" data-testid="engine-error">
              <p className="ttl">Mesin catur gagal dimuat.</p>
              <p className="mute small">Muat ulang halaman ini, lalu buka lagi latihannya.</p>
              <button type="button" className="btn primary" data-testid="btn-reload" onClick={() => location.reload()}>
                Muat ulang
              </button>
            </div>
          )}

          {hintShown ? (
            <div className="box">
              <p className="ttl">Petunjuk</p>
              <p data-testid="drill-hint">{drill.hint}</p>
            </div>
          ) : (
            <button type="button" className="btn" data-testid="btn-hint" onClick={() => setHintShown(true)}>
              Lihat petunjuk
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
