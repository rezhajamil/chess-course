import { expect, test } from 'vitest'
import { Chess } from 'chess.js'
import { playUci } from '../training/position'
import { CHAPTERS } from './content'

// Holds for every chapter, including ones that have no lessons yet.
const lessons = CHAPTERS.flatMap((c) => c.lessons)
const steps = lessons.flatMap((l) => l.steps.map((step, i) => ({ step, where: `${l.id} langkah ${i + 1}` })))
const SQUARE = /^[a-h][1-8]$/

test('chapter and lesson ids are unique', () => {
  const chapterIds = CHAPTERS.map((c) => c.id)
  const lessonIds = lessons.map((l) => l.id)
  expect(new Set(chapterIds).size).toBe(chapterIds.length)
  expect(new Set(lessonIds).size).toBe(lessonIds.length)
  expect(lessonIds.length).toBeGreaterThan(0)
})

test('every position loads in chess.js', () => {
  for (const { step, where } of steps) {
    if (step.fen !== undefined) expect(() => new Chess(step.fen), where).not.toThrow()
  }
})

test('every exercise accepts at least one move, and every accepted move is legal', () => {
  for (const { step, where } of steps) {
    if (step.kind !== 'move') continue
    expect(step.accept.length, where).toBeGreaterThan(0)
    for (const uci of step.accept) expect(() => playUci(new Chess(step.fen), uci), `${where}: ${uci}`).not.toThrow()
  }
})

test('arrows and circles point at real squares', () => {
  for (const { step, where } of steps) {
    if (step.kind !== 'text') continue
    for (const sq of [...(step.arrows ?? []).flat(), ...(step.marks ?? [])]) expect(sq, where).toMatch(SQUARE)
  }
})

test('no step text is longer than 700 characters', () => {
  for (const { step, where } of steps) {
    const texts = step.kind === 'text' ? [step.text] : [step.prompt, step.hint, step.explain]
    for (const text of texts) {
      expect(text.trim().length, where).toBeGreaterThan(0)
      expect(text.length, where).toBeLessThanOrEqual(700)
    }
  }
})

test('every lesson has at least 5 steps, 2 of them exercises', () => {
  for (const lesson of lessons) {
    expect(lesson.steps.length, lesson.id).toBeGreaterThanOrEqual(5)
    expect(lesson.steps.filter((s) => s.kind === 'move').length, lesson.id).toBeGreaterThanOrEqual(2)
  }
})
