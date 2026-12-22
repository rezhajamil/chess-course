import { GRADE_LABEL, type ReviewedMove } from '../types'
import { toFigurine } from '../review/classify'

export interface CoachCardProps {
  move: ReviewedMove | null // null = start position
  hasKey?: boolean
  hasLessons?: boolean // the whole-game AI explanation is already stored
  busy?: boolean // an AI request is running
  error?: string | null
  errorDetail?: string // what the API itself said, shown folded under the error
  askFailed?: boolean // the error came from the whole-game request
  onAsk?: () => void // ask AI about the whole game
  onExplain?: () => void // ask AI about this move only
  onSettings?: () => void
}

export function CoachCard(p: CoachCardProps) {
  const { move } = p
  return (
    <section className={`box coach${move ? ` g-${move.grade}` : ''}`} data-testid="coach-card">
      {move ? (
        <>
          <h2 className="ttl" data-testid="coach-heading">
            <span className="dot" aria-hidden="true" />
            Langkah {Math.floor(move.ply / 2) + 1}
            {move.color === 'b' && ' (Hitam)'}: {toFigurine(move.san)} · {GRADE_LABEL[move.grade]}
          </h2>
          <p>{move.ai ?? move.note}</p>
          {/* the automatic note already names the better move; never say it twice */}
          {move.bestSan && move.bestUci !== move.uci && (move.ai || !move.note.includes('Lebih baik')) && (
            <p data-testid="better-move">
              <b className="better">Lebih baik: {toFigurine(move.bestSan)}</b> (panah biru)
            </p>
          )}
        </>
      ) : (
        <h2 className="ttl" data-testid="coach-heading">
          Posisi awal. Tekan Berikutnya untuk mulai.
        </h2>
      )}

      <div aria-live="polite">
        {p.busy && (
          <p className="mute" data-testid="ai-pending">
            Pelatih sedang menulis penjelasan…
          </p>
        )}
        {p.error && (
          <p className="err" data-testid="ai-error">
            {p.error}
          </p>
        )}
        {p.error && p.errorDetail && (
          <details data-testid="ai-error-detail">
            <summary>Rincian teknis</summary>
            {p.errorDetail}
          </details>
        )}
      </div>

      {!p.busy && p.hasKey && (
        <div className="actions">
          {move && !move.ai && (
            <button type="button" className="btn rv-btn" data-testid="btn-explain-move" onClick={p.onExplain}>
              Jelaskan langkah ini
            </button>
          )}
          {!p.hasLessons && (
            <button type="button" className="btn rv-btn" data-testid="btn-ai-retry" onClick={p.onAsk}>
              {p.error && p.askFailed ? 'Coba lagi' : 'Minta penjelasan AI'}
            </button>
          )}
        </div>
      )}
      {!p.hasKey && !p.hasLessons && (
        <>
          <p className="mute">Masukkan kunci AI di Pengaturan untuk penjelasan pelatih.</p>
          <div className="actions">
            <button type="button" className="btn rv-btn" data-testid="btn-open-settings" onClick={p.onSettings}>
              Buka Pengaturan
            </button>
          </div>
        </>
      )}

      {move?.ai && <p className="mute foot">Penjelasan ditulis AI · nilai langkah dihitung mesin catur</p>}
    </section>
  )
}
