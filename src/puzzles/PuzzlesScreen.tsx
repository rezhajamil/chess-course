import type { TrainingProgress } from '../training/progress'

export interface PuzzlesScreenProps {
  progress: TrainingProgress['puzzles']
  onProgress(next: TrainingProgress['puzzles']): void
  onBack(): void
}

// Placeholder until the module is built.
export function PuzzlesScreen({ onBack }: PuzzlesScreenProps) {
  return (
    <main className="screen" data-testid="screen-puzzles">
      <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Latihan</button>
    </main>
  )
}
