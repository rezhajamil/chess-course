import { useEffect, useState } from 'react'
import {
  applyMove, fenOf, inCheck, lastMoveSquares, legalDests, needsPromotion, resign, sanList, turnOf, undoPlayerMove,
} from '../game/game'
import type { EndReason, Engine, GameRecord } from '../types'
import { Board } from './Board'
import { MoveList } from './MoveList'
import { PromotionPicker } from './PromotionPicker'

interface PlayScreenProps {
  game: GameRecord
  engine: Engine
  onChange(g: GameRecord): void
  onReview(): void
  onHome(): void
}

const COLOR_NAME = { w: 'Putih', b: 'Hitam' }

const END_TEXT: Record<EndReason, (won: boolean) => string> = {
  checkmate: (won) => (won ? 'Skakmat. Anda menang.' : 'Skakmat. Anda kalah.'),
  resign: () => 'Anda menyerah.',
  stalemate: () => 'Remis karena tidak ada langkah yang bisa dijalankan.',
  repetition: () => 'Remis karena posisi berulang tiga kali.',
  'fifty-move': () => 'Remis karena 50 langkah berturut-turut tanpa pion bergerak atau bidak dimakan.',
  insufficient: () => 'Remis karena bidak yang tersisa tidak cukup untuk skakmat.',
}

export function PlayScreen({ game, engine, onChange, onReview, onHome }: PlayScreenProps) {
  const [engineFailed, setEngineFailed] = useState(false)
  const [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null)
  const [askResign, setAskResign] = useState(false)

  const { moves, playerColor } = game
  const over = game.result !== null
  const turn = turnOf(moves)
  const playerToMove = !over && turn === playerColor
  const thinking = !over && !playerToMove && !engineFailed

  // The computer's move. A reply only counts for the exact game state it was asked for: any change
  // to `game` (new move, undo, resign, another game) or leaving the screen marks it stale.
  useEffect(() => {
    if (game.result !== null || turnOf(game.moves) === game.playerColor || engineFailed) return
    let stale = false
    engine
      .bestMove(fenOf(game.moves), game.level)
      .then((uci) => {
        if (!stale) onChange(applyMove(game, uci))
      })
      .catch(() => {
        if (!stale) setEngineFailed(true)
      })
    return () => {
      stale = true
    }
  }, [game, engine, onChange, engineFailed])

  const play = (uci: string) => {
    setPromotion(null)
    onChange(applyMove(game, uci))
  }
  const onMove = (from: string, to: string) => {
    if (needsPromotion(moves, from, to)) setPromotion({ from, to })
    else play(from + to)
  }

  const undone = undoPlayerMove(game)
  const won = (game.result === 'white') === (playerColor === 'w')

  return (
    <main className="screen wide" data-testid="screen-play">
      <header className="topbar">
        <button type="button" className="btn" data-testid="btn-back" onClick={onHome}>‹ Beranda</button>
        <h1>Main</h1>
      </header>

      <div className="split">
        <div className="board-col">
          <div className="who">
            <span>Komputer · Tingkat {game.level}</span>
            <span className="mute" aria-live="polite">
              {thinking && <span data-testid="thinking">sedang berpikir…</span>}
            </span>
          </div>
          <div className="board-holder">
            <Board
              fen={fenOf(moves)}
              orientation={playerColor}
              turn={turn}
              dests={playerToMove && !promotion ? legalDests(moves) : undefined}
              movableColor={playerColor}
              lastMove={lastMoveSquares(moves)}
              check={inCheck(moves)}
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
            <span>Anda ({COLOR_NAME[playerColor]})</span>
            <span className="mute" aria-live="polite">{playerToMove && 'Giliran Anda'}</span>
          </div>
        </div>

        <div className="play-side">
          {over && game.endReason && (
            <div className="box result">
              <p className="ttl" data-testid="game-result" role="status" aria-live="polite">
                {END_TEXT[game.endReason](won)}
              </p>
              <div className="btn-row">
                <button type="button" className="btn primary" data-testid="btn-review" onClick={onReview}>
                  Ulas permainan ini
                </button>
                <button type="button" className="btn" data-testid="btn-home" onClick={onHome}>
                  Kembali ke beranda
                </button>
              </div>
            </div>
          )}

          {engineFailed && !over && (
            <div className="box" role="alert" data-testid="engine-error">
              <p className="ttl">Mesin catur gagal dimuat.</p>
              <p className="mute small">Permainan Anda tetap tersimpan.</p>
              <button type="button" className="btn primary" data-testid="btn-reload" onClick={() => location.reload()}>
                Muat ulang
              </button>
            </div>
          )}

          <div className="box play-moves">
            <MoveList sans={sanList(moves)} current={moves.length - 1} />
          </div>

          {!over && (askResign ? (
            <div className="box" role="group" aria-label="Yakin menyerah?">
              <p className="ttl">Yakin menyerah?</p>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn"
                  data-testid="btn-resign-yes"
                  onClick={() => {
                    setAskResign(false)
                    onChange(resign(game))
                  }}
                >
                  Ya, menyerah
                </button>
                <button type="button" className="btn primary" data-testid="btn-resign-no" autoFocus onClick={() => setAskResign(false)}>
                  Tidak, lanjut main
                </button>
              </div>
            </div>
          ) : (
            <div className="btn-row">
              <button
                type="button"
                className="btn"
                data-testid="btn-undo"
                disabled={!playerToMove || !!promotion || undone === game}
                onClick={() => onChange(undone)}
              >
                Batalkan langkah
              </button>
              <button type="button" className="btn" data-testid="btn-resign" onClick={() => setAskResign(true)}>
                Menyerah
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
