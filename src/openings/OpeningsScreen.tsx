import type { TrainingProgress } from '../training/progress'

export interface OpeningsScreenProps {
  progress: TrainingProgress['openings']
  onProgress(next: TrainingProgress['openings']): void
  onBack(): void
}

// Placeholder until the module is built.
export function OpeningsScreen({ onBack }: OpeningsScreenProps) {
  return (
    <main className="screen" data-testid="screen-openings">
      <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Latihan</button>
    </main>
  )
}
