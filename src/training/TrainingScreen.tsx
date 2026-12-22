import type { TrainingModule, TrainingProgress } from './progress'

interface TrainingScreenProps {
  progress: TrainingProgress
  onOpen(module: TrainingModule): void
  onBack(): void
}

const CARDS: { module: TrainingModule; title: string; text: string; done: string }[] = [
  { module: 'lessons', title: 'Pelajaran', text: 'Belajar strategi langkah demi langkah, lalu langsung mencobanya di papan.', done: 'pelajaran selesai' },
  { module: 'puzzles', title: 'Teka-teki taktik', text: 'Cari langkah terbaik di posisi dari permainan sungguhan.', done: 'teka-teki selesai' },
  { module: 'openings', title: 'Latihan pembukaan', text: 'Pelajari langkah awal yang populer beserta alasannya, lalu uji hafalan Anda.', done: 'pembukaan dipelajari' },
  { module: 'endgames', title: 'Latihan akhir permainan', text: 'Menangkan atau tahan remis posisi akhir melawan komputer.', done: 'latihan selesai' },
]

const doneCount = (progress: TrainingProgress, module: TrainingModule) =>
  module === 'openings'
    ? Object.values(progress.openings).filter((o) => o?.learned).length
    : Object.keys(progress[module]).length

export function TrainingScreen({ progress, onOpen, onBack }: TrainingScreenProps) {
  return (
    <main className="screen" data-testid="screen-training">
      <header className="topbar">
        <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Beranda</button>
        <h1>Latihan</h1>
      </header>
      <ul className="games">
        {CARDS.map((c) => (
          <li key={c.module}>
            <button type="button" className="btn game" data-testid={`card-${c.module}`} onClick={() => onOpen(c.module)}>
              <span>
                <b>{c.title}</b>
                <br />
                {c.text}
                <br />
                <span className="mute small">{doneCount(progress, c.module)} {c.done}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
