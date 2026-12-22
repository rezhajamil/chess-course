import { useState } from 'react'
import type { Color, Level, Settings } from '../types'

interface NewGameScreenProps {
  settings: Settings
  onStart(level: Level, color: Color | 'random'): void
  onBack(): void
}

const LEVEL_HINT: Record<Level, string> = {
  1: 'Pemula', 2: 'Mudah', 3: 'Agak mudah', 4: 'Sedang',
  5: 'Agak sulit', 6: 'Sulit', 7: 'Kuat', 8: 'Sangat kuat',
}
const LEVELS = Object.keys(LEVEL_HINT).map(Number) as Level[]

const COLORS: { value: Color | 'random'; label: string }[] = [
  { value: 'w', label: 'Putih' },
  { value: 'b', label: 'Hitam' },
  { value: 'random', label: 'Acak' },
]

export function NewGameScreen({ settings, onStart, onBack }: NewGameScreenProps) {
  const [level, setLevel] = useState<Level>(settings.lastLevel)
  const [color, setColor] = useState<Color | 'random'>(settings.lastColor)

  return (
    <main className="screen" data-testid="screen-new">
      <header className="topbar">
        <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Beranda</button>
        <h1>Main baru</h1>
      </header>

      <h2 id="pick-level">Tingkat lawan</h2>
      <div className="choices levels" role="group" aria-labelledby="pick-level">
        {LEVELS.map((n) => (
          <button
            key={n}
            type="button"
            className="btn choice"
            aria-pressed={n === level}
            data-testid={`level-${n}`}
            onClick={() => setLevel(n)}
          >
            <b>{n}</b>
            <span className="small">{LEVEL_HINT[n]}</span>
          </button>
        ))}
      </div>

      <h2 id="pick-color">Warna Anda</h2>
      <div className="choices" role="group" aria-labelledby="pick-color">
        {COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            className="btn choice"
            aria-pressed={c.value === color}
            data-testid={`color-${c.value}`}
            onClick={() => setColor(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <p className="mute small">Putih selalu jalan lebih dulu.</p>

      <button type="button" className="btn primary" data-testid="btn-start" onClick={() => onStart(level, color)}>
        Mulai
      </button>
    </main>
  )
}
