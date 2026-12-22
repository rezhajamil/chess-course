const KEY = 'chess.training'

/** What the player has finished in each training module. One slice per module. */
export interface TrainingProgress {
  puzzles: Record<string, 'solved' | 'failed'>                    // puzzle id → first try: clean, or with a mistake or the answer shown
  endgames: Record<string, true>                                  // drill id → goal reached at least once
  lessons: Record<string, true>                                   // lesson id → read to the end
  openings: Record<string, { learned: boolean; best: number }>    // opening id → walked through once; best test score 0..100
}

export type TrainingModule = keyof TrainingProgress

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

// shortcut: only the shape of each slice is checked, not every value inside it; only this app writes the key.
export function loadProgress(): TrainingProgress {
  let raw: unknown = null
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? 'null')
  } catch {
    // unreadable or unparsable storage reads as "nothing done yet"
  }
  const slice = (name: TrainingModule) => (isObject(raw) && isObject(raw[name]) ? raw[name] : {})
  return {
    puzzles: slice('puzzles') as TrainingProgress['puzzles'],
    endgames: slice('endgames') as TrainingProgress['endgames'],
    lessons: slice('lessons') as TrainingProgress['lessons'],
    openings: slice('openings') as TrainingProgress['openings'],
  }
}

export function saveProgress(p: TrainingProgress): void {
  localStorage.setItem(KEY, JSON.stringify(p))
}
