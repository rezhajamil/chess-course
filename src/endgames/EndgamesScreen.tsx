import type { TrainingProgress } from '../training/progress'
import type { Engine } from '../types'

export interface EndgamesScreenProps {
  engine: Engine
  progress: TrainingProgress['endgames']
  onProgress(next: TrainingProgress['endgames']): void
  onBack(): void
}

// Placeholder until the module is built.
export function EndgamesScreen({ onBack }: EndgamesScreenProps) {
  return (
    <main className="screen" data-testid="screen-endgames">
      <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Latihan</button>
    </main>
  )
}
