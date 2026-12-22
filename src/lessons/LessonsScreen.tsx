import type { TrainingProgress } from '../training/progress'

export interface LessonsScreenProps {
  progress: TrainingProgress['lessons']
  onProgress(next: TrainingProgress['lessons']): void
  onBack(): void
}

// Placeholder until the module is built.
export function LessonsScreen({ onBack }: LessonsScreenProps) {
  return (
    <main className="screen" data-testid="screen-lessons">
      <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Latihan</button>
    </main>
  )
}
