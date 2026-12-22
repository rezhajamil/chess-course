import type { Color } from '../types'

/**
 * One screen of a lesson.
 * - 'text': an explanation, optionally with a position, arrows ([from, to]) and circled squares.
 * - 'move': the learner must play one of the `accept` moves (UCI) in `fen`. The side to move in
 *   `fen` is the learner. `hint` is shown after a wrong try, `explain` after the right move.
 * `orientation` defaults to the side to move in `fen` (White when there is no fen).
 */
export type Step =
  | { kind: 'text'; text: string; fen?: string; orientation?: Color; arrows?: [string, string][]; marks?: string[] }
  | { kind: 'move'; prompt: string; fen: string; accept: string[]; explain: string; hint: string; orientation?: Color }

export interface Lesson {
  id: string        // unique across all chapters, e.g. "pusat"
  title: string
  summary: string   // one sentence shown in the lesson list
  steps: Step[]
}

export interface Chapter {
  id: string
  title: string
  summary: string
  lessons: Lesson[]
}
