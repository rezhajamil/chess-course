import { useState } from 'react'
import { Chess } from 'chess.js'
import { destsOf, isPromotion, playUci } from '../training/position'
import type { TrainingProgress } from '../training/progress'
import { Board } from '../ui/Board'
import { PromotionPicker } from '../ui/PromotionPicker'
import { toFigurine } from '../ui/figurine'
import { CHAPTERS } from './content'
import type { Lesson } from './lesson'
import './lessons.css'

export interface LessonsScreenProps {
  progress: TrainingProgress['lessons']
  onProgress(next: TrainingProgress['lessons']): void
  onBack(): void
}

const COLOR_NAME = { w: 'Putih', b: 'Hitam' }

/** Blank lines split paragraphs; a paragraph that is just "Ringkasan" is the summary heading. */
function Paragraphs({ text }: { text: string }) {
  return text.split(/\n\s*\n/).map((para, i) => (
    <p key={i} className={para.trim() === 'Ringkasan' ? 'ttl' : undefined}>{para.trim()}</p>
  ))
}

interface StepViewProps {
  lesson: Lesson
  index: number
  onPrev(): void
  onNext(): void
}

/** One step of a lesson. Mounted with a key per step, so its state starts fresh on every step. */
function StepView({ lesson, index, onPrev, onNext }: StepViewProps) {
  const step = lesson.steps[index]
  const [wrong, setWrong] = useState(0)
  const [shown, setShown] = useState(false)
  const [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null)
  const [played, setPlayed] = useState<{ san: string; fen: string; squares: [string, string] } | null>(null)

  const isMove = step.kind === 'move'
  const fen = played?.fen ?? step.fen
  const chess = fen ? new Chess(fen) : null
  const learner = step.fen ? new Chess(step.fen).turn() : 'w'
  const waiting = isMove && !played // the learner still has to find the move
  const last = index === lesson.steps.length - 1

  const tryMove = (uci: string) => {
    setPromotion(null)
    if (step.kind !== 'move') return
    if (!step.accept.includes(uci)) {
      setWrong((n) => n + 1) // the re-render puts the piece back: the Board follows its props
      return
    }
    const after = new Chess(step.fen)
    const m = playUci(after, uci)
    setPlayed({ san: m.san, fen: after.fen(), squares: [m.from, m.to] })
  }
  const onMove = (from: string, to: string) => {
    if (chess && isPromotion(chess, from, to)) setPromotion({ from, to })
    else tryMove(from + to)
  }

  const answer = isMove ? step.accept[0] : ''

  return (
    <div className="split" data-testid="lesson-step" data-step={index} data-kind={step.kind}>
      {chess && (
        <div className="board-col">
          <div className="board-holder">
            <Board
              fen={chess.fen()}
              orientation={step.orientation ?? learner}
              turn={chess.turn()}
              dests={waiting && !promotion ? destsOf(chess) : undefined}
              movableColor={learner}
              lastMove={played?.squares}
              check={chess.isCheck()}
              arrows={step.kind === 'text' ? step.arrows : waiting && shown ? [[answer.slice(0, 2), answer.slice(2, 4)]] : undefined}
              marks={step.kind === 'text' ? step.marks : undefined}
              onMove={onMove}
            />
            {promotion && waiting && (
              <PromotionPicker
                onPick={(piece) => tryMove(promotion.from + promotion.to + piece)}
                onCancel={() => setPromotion(null)}
              />
            )}
          </div>
          {isMove && (
            <div className="who">
              <span>Anda bermain {COLOR_NAME[learner]}</span>
              <span className="mute">{waiting && 'Giliran Anda'}</span>
            </div>
          )}
        </div>
      )}

      <div className="play-side ls-side">
        <div className="box ls-panel">
          <h2 className="mute small" data-testid="lesson-count">Langkah {index + 1} dari {lesson.steps.length}</h2>

          {step.kind === 'text' ? (
            <div className="ls-text" data-testid="lesson-text"><Paragraphs text={step.text} /></div>
          ) : (
            <>
              <div className="ls-text" data-testid="lesson-prompt"><Paragraphs text={step.prompt} /></div>
              <div className="ls-text" role="status" aria-live="polite">
                {played ? (
                  <>
                    <p className="ttl ls-right">Benar: {toFigurine(played.san)}</p>
                    <div className="ls-text" data-testid="lesson-explain"><Paragraphs text={step.explain} /></div>
                  </>
                ) : wrong > 0 && (
                  <>
                    <p className="ttl ls-wrong">Belum tepat. Coba lagi.</p>
                    <p data-testid="lesson-feedback">{step.hint}</p>
                  </>
                )}
              </div>
              {waiting && wrong >= 2 && !shown && (
                <button type="button" className="btn" data-testid="btn-show" onClick={() => setShown(true)}>
                  Tunjukkan langkahnya
                </button>
              )}
              {waiting && shown && <p className="mute small">Ikuti panah biru di papan.</p>}
            </>
          )}

          <div className="btn-row">
            <button type="button" className="btn" data-testid="btn-prev" disabled={index === 0} onClick={onPrev}>
              Kembali
            </button>
            {!waiting && (
              <button type="button" className="btn primary" data-testid="btn-continue" onClick={onNext}>
                {last ? 'Selesai' : 'Lanjut'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function LessonsScreen({ progress, onProgress, onBack }: LessonsScreenProps) {
  const [open, setOpen] = useState<{ lesson: Lesson; index: number } | null>(null)

  if (open) {
    const { lesson, index } = open
    const next = () => {
      if (index < lesson.steps.length - 1) return setOpen({ lesson, index: index + 1 })
      onProgress({ ...progress, [lesson.id]: true })
      setOpen(null)
    }
    return (
      <main className="screen wide" data-testid="screen-lessons" data-lesson-id={lesson.id}>
        <header className="topbar">
          <button type="button" className="btn" data-testid="btn-back" onClick={() => setOpen(null)}>‹ Pelajaran</button>
          <h1>{lesson.title}</h1>
        </header>
        <StepView
          key={`${lesson.id}-${index}`}
          lesson={lesson}
          index={index}
          onPrev={() => setOpen({ lesson, index: index - 1 })}
          onNext={next}
        />
      </main>
    )
  }

  return (
    <main className="screen" data-testid="screen-lessons">
      <header className="topbar">
        <button type="button" className="btn" data-testid="btn-back" onClick={onBack}>‹ Latihan</button>
        <h1>Pelajaran</h1>
      </header>
      {CHAPTERS.filter((chapter) => chapter.lessons.length > 0).map((chapter) => (
        <section key={chapter.id} className="ls-chapter" data-testid={`chapter-${chapter.id}`}>
          <h2>{chapter.title}</h2>
          <p className="mute small">{chapter.summary}</p>
          <ul className="games">
            {chapter.lessons.map((lesson) => (
              <li key={lesson.id}>
                <button
                  type="button"
                  className="btn game"
                  data-testid={`lesson-${lesson.id}`}
                  onClick={() => setOpen({ lesson, index: 0 })}
                >
                  <span>
                    <b>{lesson.title}</b>
                    <br />
                    {lesson.summary}
                  </span>
                  {progress[lesson.id] && <span className="ls-done">✓ Selesai</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
