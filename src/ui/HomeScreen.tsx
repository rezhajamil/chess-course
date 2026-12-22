import type { GameRecord } from '../types'

interface HomeScreenProps {
  current: GameRecord | null
  games: GameRecord[]
  onNew(): void
  onContinue(): void
  onOpen(id: string): void
  onTraining(): void
  onSettings(): void
}

const outcome = (g: GameRecord) =>
  g.result === 'draw' ? 'Remis' : (g.result === 'white') === (g.playerColor === 'w') ? 'Menang' : 'Kalah'

const dateOf = (g: GameRecord) =>
  new Date(g.startedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

export function HomeScreen({ current, games, onNew, onContinue, onOpen, onTraining, onSettings }: HomeScreenProps) {
  const finished = games.filter((g) => g.result !== null)
  return (
    <main className="screen" data-testid="screen-home">
      <h1>Chess Course</h1>

      {current && (
        <button type="button" className="btn primary" data-testid="btn-continue" onClick={onContinue}>
          Lanjutkan permainan
        </button>
      )}
      <button type="button" className={current ? 'btn' : 'btn primary'} data-testid="btn-new-game" onClick={onNew}>
        Main baru
      </button>
      <button type="button" className="btn" data-testid="btn-training" onClick={onTraining}>
        Latihan
      </button>
      {current && (
        <p className="mute small">Kalau Anda mulai permainan baru, permainan yang belum selesai akan dihapus.</p>
      )}

      <h2>Riwayat</h2>
      {finished.length === 0 ? (
        <p className="mute" data-testid="empty-history">Belum ada permainan. Tekan Main baru untuk mulai.</p>
      ) : (
        <ul className="games">
          {finished.map((g) => (
            <li key={g.id}>
              <button type="button" className="btn game" data-testid="game-item" data-id={g.id} onClick={() => onOpen(g.id)}>
                <span>
                  <b>{outcome(g)}</b> · Tingkat {g.level}
                  {g.review && <> · Ketepatan {Math.round(g.review.accuracy[g.playerColor])}%</>}
                </span>
                <span className="mute">{dateOf(g)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="btn" data-testid="btn-settings" onClick={onSettings}>
        Pengaturan
      </button>
    </main>
  )
}
