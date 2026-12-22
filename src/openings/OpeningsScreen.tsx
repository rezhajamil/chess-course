import { useEffect, useState } from 'react'
import type { TrainingProgress } from '../training/progress'
import { destsOf } from '../training/position'
import { Board } from '../ui/Board'
import { toFigurine } from '../ui/figurine'
import { OPENINGS, type Opening } from './openings'
import { expectedUci, moverAt, playerMoves, positionAt, record, score, turnAt } from './trainer'
import './openings.css'

export interface OpeningsScreenProps {
  progress: TrainingProgress['openings']
  onProgress(next: TrainingProgress['openings']): void
  onBack(): void
}

type Mode = 'learn' | 'test'

const COLOR_NAME = { w: 'Putih', b: 'Hitam' }
const REPLY_MS = 500 // pause before the opponent's move plays itself

/** Which moves of the line have their idea on screen after `plies` moves. */
function shownPlies(opening: Opening, mode: Mode, plies: number): number[] {
  const last = plies - 1
  let shown: number[]
  if (mode === 'learn') {
    // the move just played, and the player's next move together with its idea
    shown = turnAt(opening, plies) === 'player' ? [last, plies] : [last]
  } else {
    // only moves already played: the player's last move and the opponent's answer to it
    shown = moverAt(opening, last) === 'player' ? [last] : [last - 1, last]
  }
  return shown.filter((ply) => ply >= 0)
}

export function OpeningsScreen({ progress, onProgress, onBack }: OpeningsScreenProps) {
  const [opening, setOpening] = useState<Opening | null>(null)
  const [mode, setMode] = useState<Mode | null>(null)
  const [plies, setPlies] = useState(0) // moves of the line played so far
  const [wrong, setWrong] = useState(0) // wrong tries on the move being asked
  const [right, setRight] = useState(0) // test: moves found at the first try

  const start = (next: Mode | null) => {
    setMode(next)
    setPlies(0)
    setWrong(0)
    setRight(0)
  }

  /** Plays the line's next move; at the end of the line the result is saved. */
  const advance = (rightNow: number) => {
    if (!opening || !mode) return
    setPlies(plies + 1)
    setWrong(0)
    setRight(rightNow)
    if (plies + 1 === opening.line.length) {
      const result = mode === 'learn' ? { learned: true } : { score: score(rightNow, playerMoves(opening)) }
      onProgress(record(progress, opening.id, result))
    }
  }

  // The opponent's move plays itself. No dependency list on purpose: the timer belongs to the render
  // that set it, so a new move, another mode or opening, or leaving the screen cancels it (dev mode
  // also runs effects twice), and `advance` always saves against the latest progress.
  useEffect(() => {
    if (!opening || !mode || turnAt(opening, plies) !== 'opponent') return
    const timer = setTimeout(() => advance(right), REPLY_MS)
    return () => clearTimeout(timer)
  })

  if (!opening) {
    return (
      <main className="screen" data-testid="screen-openings">
        <header className="topbar">
          <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Latihan</button>
          <h1>Latihan pembukaan</h1>
        </header>
        <p className="mute">Pilih satu pembukaan. Pelajari dulu langkah beserta alasannya, lalu uji hafalan Anda.</p>
        <ul className="games">
          {OPENINGS.map((o) => {
            const done = progress[o.id]
            return (
              <li key={o.id}>
                <button
                  type="button"
                  className="btn op-item"
                  data-testid={`opening-${o.id}`}
                  onClick={() => {
                    setOpening(o)
                    start(null)
                  }}
                >
                  <b>{o.name}</b>
                  <span className="mute small">Anda bermain {COLOR_NAME[o.side]}</span>
                  <span>{o.summary}</span>
                  {done?.learned && <span className="op-state small">Sudah dipelajari</span>}
                  {/* shortcut: a best score of 0% reads as "not tested yet", the saved shape cannot tell them apart */}
                  {done && done.best > 0 && <span className="op-state small">Nilai uji terbaik: {done.best}%</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </main>
    )
  }

  const { line, side } = opening
  const chess = positionAt(opening, plies)
  const turn = mode ? turnAt(opening, plies) : 'done'
  const expected = turn === 'player' ? expectedUci(opening, plies) : null
  const showArrow = expected !== null && (mode === 'learn' || wrong >= 2)
  const last = chess.history({ verbose: true }).at(-1)
  const total = playerMoves(opening)
  const played = line.slice(0, plies).filter((_, ply) => moverAt(opening, ply) === 'player').length
  const finished = mode !== null && plies === line.length
  const best = progress[opening.id]?.best ?? 0

  // shortcut: no promotion picker, because no line reaches a promotion; add PromotionPicker if one ever does.
  const onMove = (from: string, to: string) => {
    if (from + to === expected) advance(right + (wrong === 0 ? 1 : 0))
    else setWrong(wrong + 1) // the position stays as it is, so the board puts the piece back
  }

  const modeButtons = (
    <div className="btn-row">
      <button type="button" className={mode === 'test' ? 'btn' : 'btn primary'} data-testid="btn-learn" aria-pressed={mode === 'learn'} onClick={() => start('learn')}>
        {mode === 'learn' ? 'Pelajari dari awal' : 'Pelajari'}
      </button>
      <button type="button" className={mode === 'test' ? 'btn primary' : 'btn'} data-testid="btn-test" aria-pressed={mode === 'test'} onClick={() => start('test')}>
        {mode === 'test' ? 'Uji dari awal' : 'Uji hafalan'}
      </button>
    </div>
  )

  return (
    <main className="screen wide" data-testid="screen-openings" data-opening-id={opening.id} data-mode={mode ?? ''} data-ply={plies}>
      <header className="topbar">
        <button type="button" className="btn" data-testid="btn-back" onClick={() => setOpening(null)}>‹ Daftar pembukaan</button>
        <h1>{opening.name}</h1>
      </header>

      <div className="split">
        <div className="board-col">
          <div className="who">
            <span>Lawan ({COLOR_NAME[side === 'w' ? 'b' : 'w']})</span>
            <span className="mute" aria-live="polite">{turn === 'opponent' && 'sedang melangkah…'}</span>
          </div>
          <div className="board-holder">
            <Board
              fen={chess.fen()}
              orientation={side}
              turn={chess.turn()}
              dests={turn === 'player' ? destsOf(chess) : undefined}
              movableColor={side}
              lastMove={last ? [last.from, last.to] : null}
              check={chess.inCheck()}
              arrow={showArrow ? { from: expected.slice(0, 2), to: expected.slice(2, 4) } : null}
              onMove={onMove}
            />
          </div>
          <div className="who">
            <span>Anda ({COLOR_NAME[side]})</span>
            <span className="mute">{mode && `Langkah Anda: ${played} dari ${total}`}</span>
          </div>
        </div>

        <div className="play-side">
          {!mode && (
            <div className="box op-box">
              <p className="mute small">Anda bermain {COLOR_NAME[side]}</p>
              <p>{opening.summary}</p>
              <p className="mute small">
                “Pelajari” menunjukkan setiap langkah beserta alasannya. “Uji hafalan” meminta Anda menjalankannya sendiri tanpa bantuan.
              </p>
              {best > 0 && <p className="op-state small">Nilai uji terbaik: {best}%</p>}
            </div>
          )}

          {mode && (
            <div className="box op-box" data-testid="opening-idea" role="status" aria-live="polite">
              {turn === 'player' && (
                <p className="ttl" data-testid="opening-prompt">
                  {mode === 'learn'
                    ? 'Giliran Anda. Jalankan langkah yang ditunjukkan panah di papan.'
                    : 'Giliran Anda. Jalankan langkah berikutnya dari ingatan.'}
                </p>
              )}
              {plies === 0 && turn === 'opponent' && <p className="mute">Lawan melangkah lebih dulu…</p>}
              {shownPlies(opening, mode, plies).map((ply) => (
                <p key={ply} className={ply === plies ? 'op-next' : undefined}>
                  <b>
                    {ply === plies ? 'Langkah Anda sekarang' : moverAt(opening, ply) === 'player' ? 'Langkah Anda' : 'Langkah lawan'}
                    : {toFigurine(line[ply].san)}
                  </b>
                  <br />
                  {line[ply].idea}
                </p>
              ))}
            </div>
          )}

          {expected !== null && wrong > 0 && (
            <p className="box op-feedback" data-testid="opening-feedback" role="status" aria-live="polite">
              {mode === 'learn'
                ? `Di jalur ini langkahnya ${toFigurine(line[plies].san)}.`
                : `Belum tepat. Coba lagi.${wrong >= 2 ? ' Langkahnya kini ditunjukkan panah di papan.' : ''}`}
            </p>
          )}

          {finished && mode === 'learn' && (
            <div className="box op-box" data-testid="opening-done" role="status" aria-live="polite">
              <p className="ttl">Jalur ini selesai. Yang Anda tuju setelah ini:</p>
              <ul className="op-plans">
                {opening.plans.map((plan) => <li key={plan}>{plan}</li>)}
              </ul>
              <p className="mute small">Sudah hafal? Tekan “Uji hafalan” untuk mencobanya tanpa bantuan.</p>
            </div>
          )}

          {finished && mode === 'test' && (
            <div className="box op-box" role="status" aria-live="polite">
              <p className="ttl" data-testid="opening-score">Nilai Anda: {score(right, total)}%</p>
              <p>Anda menemukan {right} dari {total} langkah pada percobaan pertama.</p>
              <p className="mute small">Nilai uji terbaik: {best}%</p>
            </div>
          )}

          {modeButtons}
        </div>
      </div>
    </main>
  )
}
